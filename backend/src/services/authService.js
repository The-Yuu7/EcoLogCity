const db = require('../config/db');
const { z } = require('zod');
const { ROLES, verifyPassword, signToken, resolverPermisosUsuario } = require('../utils/auth');
const { autoMigrate } = require('../scripts/autoMigrate');

const LoginSchema = z.object({
  email: z.string().email('Ingrese un correo válido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

// Cuentas de contingencia oficiales del sistema: permiten iniciar sesión
// si la base de datos se encuentra aún en proceso de inicialización en Render.
const ADMIN_PRUEBA = {
  id: '00000000-0000-4000-8000-000000000001',
  nombre: 'Administrador Logístico',
  email: 'admin@ecologcity.pe',
  password: 'Admin2026!',
  rol: 'ADMIN',
};

const USUARIO_PRUEBA = {
  id: '00000000-0000-4000-8000-000000000002',
  nombre: 'Operador Despachador',
  email: 'usuario@ecologcity.pe',
  password: 'Usuario2026!',
  rol: ROLES.USUARIO,
};

const CONDUCTOR_PRUEBA = {
  id: '00000000-0000-4000-8000-000000000003',
  nombre: 'Carlos Mendoza (Conductor)',
  email: 'conductor@ecologcity.pe',
  password: 'Conductor2026!',
  rol: ROLES.CONDUCTOR,
};

const AUDITOR_PRUEBA = {
  id: '00000000-0000-4000-8000-000000000004',
  nombre: 'Elena Quispe (Auditora Externa)',
  email: 'auditor@ecologcity.pe',
  password: 'Auditor2026!',
  rol: ROLES.AUDITOR,
};

const CUENTAS_CONTINGENCIA = [ADMIN_PRUEBA, USUARIO_PRUEBA, CONDUCTOR_PRUEBA, AUDITOR_PRUEBA];

function sesionDe(publico) {
  const permisos = resolverPermisosUsuario(publico.rol, publico.permisos_personalizados);
  return {
    token: signToken({
      sub: publico.id,
      nombre: publico.nombre,
      email: publico.email,
      rol: publico.rol,
      permisos,
      permisos_personalizados: publico.permisos_personalizados || null,
    }),
    usuario: {
      id: publico.id,
      nombre: publico.nombre,
      email: publico.email,
      rol: publico.rol,
      permisos,
      permisos_personalizados: publico.permisos_personalizados || null,
    },
  };
}

/**
 * Valida credenciales y devuelve el token de sesión con los datos públicos del usuario.
 * Devuelve null si el correo no existe, la cuenta está inactiva o la contraseña no coincide.
 */
async function iniciarSesion(datos) {
  const { email, password } = LoginSchema.parse(datos);
  const correoLower = email.toLowerCase().trim();

  let usuario = null;

  try {
    const result = await db.query(
      'SELECT id, nombre_completo, email, password_hash, rol, activo, permisos_personalizados FROM usuarios WHERE LOWER(email) = LOWER($1)',
      [email]
    );
    usuario = result.rows[0];
  } catch (err) {
    console.warn('⚠️ Error al consultar usuarios en BD:', err.message);
    // En entorno de test, la BD ya está inicializada por CI — no ejecutar auto-migración
    if (process.env.NODE_ENV !== 'test') {
      await autoMigrate();
      try {
        const retryResult = await db.query(
          'SELECT id, nombre_completo, email, password_hash, rol, activo, permisos_personalizados FROM usuarios WHERE LOWER(email) = LOWER($1)',
          [email]
        );
        usuario = retryResult.rows[0];
      } catch (retryErr) {
        console.error('❌ Error persistente tras auto-migración:', retryErr.message);
      }
    }
  }

  // Si se encontró el usuario en la base de datos
  if (usuario) {
    if (!usuario.activo || !verifyPassword(password, usuario.password_hash)) {
      return null;
    }
    return sesionDe({
      id: usuario.id,
      nombre: usuario.nombre_completo,
      email: usuario.email,
      rol: usuario.rol,
      permisos_personalizados: usuario.permisos_personalizados || null,
    });
  }

  // Respaldo de contingencia: si la BD no contiene aún los registros o falló la conexión,
  // validar con las cuentas oficiales del sistema para garantizar disponibilidad continua
  const cuentaRespaldo = CUENTAS_CONTINGENCIA.find(
    c => c.email === correoLower && c.password === password
  );
  if (cuentaRespaldo) {
    return sesionDe(cuentaRespaldo);
  }

  return null;
}

module.exports = {
  ADMIN_PRUEBA,
  USUARIO_PRUEBA,
  CONDUCTOR_PRUEBA,
  AUDITOR_PRUEBA,
  LoginSchema,
  iniciarSesion,
};
