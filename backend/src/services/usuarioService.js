const db = require('../config/db');
const auditService = require('./auditService');
const { z } = require('zod');
const {
  ROLES,
  LISTA_ROLES,
  normalizarPermisosPersonalizados,
  resolverPermisosUsuario,
  hashPassword,
  verifyPassword,
} = require('../utils/auth');

const COLUMNAS_PUBLICAS = 'id, nombre_completo, email, rol, activo, permisos_personalizados, created_at';
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PermisosPersonalizadosSchema = z.record(z.array(z.enum(['leer', 'crear', 'editar', 'eliminar'])));

const UsuarioSchema = z.object({
  nombre_completo: z.string().trim().min(3, 'El nombre es obligatorio'),
  email: z.string().trim().email('Ingrese un correo válido').transform(e => e.toLowerCase()),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  rol: z.enum(LISTA_ROLES).default(ROLES.USUARIO),
  permisos_personalizados: PermisosPersonalizadosSchema.nullable().optional(),
});

const ActualizacionSchema = z.object({
  nombre_completo: z.string().trim().min(3, 'El nombre es obligatorio').optional(),
  email: z.string().trim().email('Ingrese un correo válido').transform(e => e.toLowerCase()).optional(),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres').optional(),
  rol: z.enum(LISTA_ROLES).optional(),
  activo: z.boolean().optional(),
  permisos_personalizados: PermisosPersonalizadosSchema.nullable().optional(),
}).refine(d => (
  d.nombre_completo !== undefined ||
  d.email !== undefined ||
  d.password !== undefined ||
  d.rol !== undefined ||
  d.activo !== undefined ||
  d.permisos_personalizados !== undefined
), {
  message: 'Indique al menos un dato (nombre, correo, contraseña, rol, estado o permisos) a actualizar',
});

/**
 * Lista los usuarios con la cantidad de pedidos que registró cada uno y sus permisos efectivos
 */
async function listarUsuarios() {
  const result = await db.query(`
    SELECT u.id, u.nombre_completo, u.email, u.rol, u.activo, u.permisos_personalizados, u.created_at,
           COUNT(p.id) FILTER (WHERE p.estado <> 'CANCELADO') AS pedidos_registrados
    FROM usuarios u
    LEFT JOIN pedidos p ON p.usuario_id = u.id
    GROUP BY u.id
    ORDER BY u.rol, u.nombre_completo;
  `);
  return result.rows.map(u => ({
    ...u,
    permisos_efectivos: resolverPermisosUsuario(u.rol, u.permisos_personalizados),
  }));
}

async function crearUsuario(datos, solicitante = null, ipOrigen = null) {
  const u = UsuarioSchema.parse(datos);
  const permisosNorm = u.permisos_personalizados ? normalizarPermisosPersonalizados(u.permisos_personalizados) : null;
  return auditService.ejecutarConAuditoria(
    async (client) => {
      const result = await client.query(
        `INSERT INTO usuarios (nombre_completo, email, password_hash, rol, permisos_personalizados)
         VALUES ($1, $2, $3, $4, $5::jsonb) RETURNING ${COLUMNAS_PUBLICAS};`,
        [u.nombre_completo, u.email, hashPassword(u.password), u.rol, permisosNorm ? JSON.stringify(permisosNorm) : null]
      );
      const creado = result.rows[0];
      return {
        ...creado,
        permisos_efectivos: resolverPermisosUsuario(creado.rol, creado.permisos_personalizados),
      };
    },
    (creado) => ({
      usuarioId: solicitante ? solicitante.id : null,
      usuarioEmail: solicitante ? solicitante.email : null,
      evento: 'USUARIO_CREADO',
      recurso: 'usuarios',
      recursoId: creado.id,
      resultado: 'EXITO',
      ipOrigen,
      detalles: {
        usuario_creado_email: creado.email,
        rol: creado.rol,
        permisos_personalizados: Boolean(creado.permisos_personalizados),
      },
    })
  );
}

/**
 * Cambia datos, rol, estado o permisos CRUD personalizados de una cuenta.
 * Un administrador no puede quitarse a sí mismo el rol ni desactivar su propia cuenta.
 */
async function actualizarUsuario(id, datos, solicitante, ipOrigen = null) {
  const cambios = ActualizacionSchema.parse(datos);
  if (solicitante && solicitante.id === id && (cambios.activo === false || (solicitante.rol === ROLES.ADMIN && cambios.rol && cambios.rol !== ROLES.ADMIN))) {
    const error = new Error('No puede desactivar ni quitar el rol de administrador a su propia cuenta');
    error.status = 400;
    throw error;
  }
  if (!UUID_REGEX.test(id)) return null;

  const actualizaPermisos = cambios.permisos_personalizados !== undefined;
  const permisosNorm = actualizaPermisos && cambios.permisos_personalizados !== null
    ? normalizarPermisosPersonalizados(cambios.permisos_personalizados)
    : null;

  return auditService.ejecutarConAuditoria(
    async (client) => {
      const sets = [
        'nombre_completo = COALESCE($2, nombre_completo)',
        'email = COALESCE($3, email)',
        'password_hash = COALESCE($4, password_hash)',
        'rol = COALESCE($5, rol)',
        'activo = COALESCE($6, activo)',
      ];
      const params = [
        id,
        cambios.nombre_completo ?? null,
        cambios.email ?? null,
        cambios.password ? hashPassword(cambios.password) : null,
        cambios.rol ?? null,
        cambios.activo ?? null,
      ];
      if (actualizaPermisos) {
        params.push(permisosNorm ? JSON.stringify(permisosNorm) : null);
        sets.push(`permisos_personalizados = $${params.length}::jsonb`);
      }

      const result = await client.query(
        `UPDATE usuarios
         SET ${sets.join(', ')}
         WHERE id = $1 RETURNING ${COLUMNAS_PUBLICAS};`,
        params
      );
      const row = result.rows[0];
      if (!row) return null;
      return {
        ...row,
        permisos_efectivos: resolverPermisosUsuario(row.rol, row.permisos_personalizados),
      };
    },
    (actualizado) => (actualizado ? {
      usuarioId: solicitante ? solicitante.id : null,
      usuarioEmail: solicitante ? solicitante.email : null,
      evento: 'USUARIO_ACTUALIZADO',
      recurso: 'usuarios',
      recursoId: actualizado.id,
      resultado: 'EXITO',
      ipOrigen,
      detalles: {
        rol: actualizado.rol,
        activo: actualizado.activo,
        cambio_clave: Boolean(cambios.password),
        permisos_personalizados: actualizaPermisos ? (permisosNorm || 'restablecidos') : undefined,
      },
    } : null)
  );
}

async function eliminarUsuario(id, solicitante, ipOrigen = null) {
  if (solicitante && solicitante.id === id) {
    throw errorConEstado('No puede eliminar su propia cuenta de administrador', 400);
  }
  if (!UUID_REGEX.test(id)) return null;

  return auditService.ejecutarConAuditoria(
    async (client) => {
      const result = await client.query(`DELETE FROM usuarios WHERE id = $1 RETURNING ${COLUMNAS_PUBLICAS};`, [id]);
      return result.rows[0] || null;
    },
    (eliminado) => (eliminado ? {
      usuarioId: solicitante ? solicitante.id : null,
      usuarioEmail: solicitante ? solicitante.email : null,
      evento: 'USUARIO_ELIMINADO',
      recurso: 'usuarios',
      recursoId: eliminado.id,
      resultado: 'EXITO',
      ipOrigen,
      detalles: { usuario_eliminado_email: eliminado.email, rol: eliminado.rol },
    } : null)
  );
}

// Perfil propio (US-016): nombre, correo y contraseña.
// Cambiar el correo o la contraseña exige confirmar la contraseña actual.
const PerfilSchema = z.object({
  nombre_completo: z.string().trim().min(3, 'El nombre es obligatorio').optional(),
  email: z.string().trim().email('Ingrese un correo válido').transform(e => e.toLowerCase()).optional(),
  password_actual: z.string().optional(),
  password_nueva: z.string().min(8, 'La nueva contraseña debe tener al menos 8 caracteres').optional(),
}).refine(d => d.nombre_completo || d.email || d.password_nueva, {
  message: 'No hay cambios que guardar',
}).refine(d => !(d.email || d.password_nueva) || d.password_actual, {
  message: 'Ingrese su contraseña actual para cambiar el correo o la contraseña',
  path: ['password_actual'],
});

function errorConEstado(mensaje, status) {
  const error = new Error(mensaje);
  error.status = status;
  return error;
}

async function obtenerPerfil(id) {
  const result = await db.query(`SELECT ${COLUMNAS_PUBLICAS} FROM usuarios WHERE id = $1`, [id]);
  return result.rows[0] || null;
}

async function actualizarPerfil(id, datos, ipOrigen = null) {
  const cambios = PerfilSchema.parse(datos);

  return auditService.ejecutarConAuditoria(
    async (client) => {
      const actual = await client.query('SELECT id, email, password_hash FROM usuarios WHERE id = $1 AND activo = true', [id]);
      if (!actual.rows[0]) throw errorConEstado('Perfil no encontrado', 404);

      const emailCambia = cambios.email && cambios.email !== actual.rows[0].email;
      if ((emailCambia || cambios.password_nueva) && !verifyPassword(cambios.password_actual, actual.rows[0].password_hash)) {
        throw errorConEstado('La contraseña actual no es correcta', 400);
      }

      const result = await client.query(
        `UPDATE usuarios
         SET nombre_completo = COALESCE($2, nombre_completo),
             email = COALESCE($3, email),
             password_hash = COALESCE($4, password_hash)
         WHERE id = $1 RETURNING ${COLUMNAS_PUBLICAS};`,
        [id, cambios.nombre_completo ?? null, emailCambia ? cambios.email : null,
          cambios.password_nueva ? hashPassword(cambios.password_nueva) : null]
      );
      return result.rows[0];
    },
    (perfil) => ({
      usuarioId: perfil.id,
      usuarioEmail: perfil.email,
      evento: 'PERFIL_ACTUALIZADO',
      recurso: 'perfil',
      recursoId: perfil.id,
      resultado: 'EXITO',
      ipOrigen,
      detalles: { cambio_clave: Boolean(cambios.password_nueva), cambio_correo: Boolean(cambios.email) },
    })
  );
}

module.exports = {
  PerfilSchema,
  obtenerPerfil,
  actualizarPerfil,
  UsuarioSchema,
  ActualizacionSchema,
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
};
