const db = require('../config/db');
const { geocodificarDireccion } = require('./geocodingService');
const auditService = require('./auditService');
const { z } = require('zod');
const { ROLES, tienePermisoUsuario } = require('../utils/auth');

const ESTADOS_PEDIDO = ['REGISTRADO', 'PLANIFICADO', 'EN_RUTA', 'ENTREGADO', 'CANCELADO'];
const ESTADOS_CONDUCTOR = ['EN_RUTA', 'ENTREGADO'];
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PedidoBaseSchema = z.object({
  cliente_nombre: z.string().min(2, 'El nombre del cliente es obligatorio'),
  cliente_telefono: z.string().optional(),
  cliente_email: z.string().email().optional().or(z.literal('')),
  direccion_texto: z.string().min(3, 'La dirección es obligatoria'),
  distrito: z.string().min(2, 'El distrito es obligatorio'),
  referencia: z.string().optional(),
  latitud: z.number().min(-13).max(-11).optional(),
  longitud: z.number().min(-76).max(-74).optional(),
  peso_kg: z.number().positive('El peso debe ser mayor a 0').default(1.0),
  volumen_m3: z.number().positive('El volumen debe ser mayor a 0').default(0.05),
  ventana_inicio: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/, 'Formato de hora HH:MM inválido'),
  ventana_fin: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/, 'Formato de hora HH:MM inválido'),
  tiempo_servicio_min: z.number().int().positive().default(10),
  prioridad: z.number().int().min(1).max(5).default(1),
  observaciones: z.string().optional(),
});

// Esquema de validación para registro de pedidos
const PedidoSchema = PedidoBaseSchema.refine(data => {
  return data.ventana_fin > data.ventana_inicio;
}, {
  message: 'La ventana de fin debe ser posterior a la ventana de inicio',
  path: ['ventana_fin'],
});

const PedidoActualizacionSchema = PedidoBaseSchema.partial().extend({
  estado: z.enum(ESTADOS_PEDIDO).optional(),
}).refine(d => Object.keys(d).length > 0, {
  message: 'Indique al menos un campo para actualizar el pedido',
});

/**
 * Agrega el filtro de propietario cuando el usuario es operador estándar (USUARIO)
 * sin permisos elevados sobre el directorio general (dashboard o eliminación).
 */
function filtroPropietario(usuario, params, alias = 'p') {
  if (!usuario || usuario.rol !== ROLES.USUARIO) return '';
  if (tienePermisoUsuario(usuario, 'dashboard', 'leer') || tienePermisoUsuario(usuario, 'pedidos', 'eliminar')) {
    return '';
  }
  params.push(usuario.id);
  return ` AND ${alias}.usuario_id = $${params.length}`;
}

/**
 * Registra un nuevo pedido con geocodificación automática si no se envían coordenadas
 */
async function crearPedido(datos, usuario = null, ipOrigen = null) {
  const validado = PedidoSchema.parse(datos);

  let lat = validado.latitud;
  let lon = validado.longitud;
  let geocodificadoInfo = null;

  // Si no se proporcionaron coordenadas, geocodificar automáticamente
  if (!lat || !lon) {
    geocodificadoInfo = await geocodificarDireccion(validado.direccion_texto, validado.distrito);
    lat = geocodificadoInfo.latitud;
    lon = geocodificadoInfo.longitud;
  }

  // Generar código de seguimiento único
  const fechaStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const codigoSeguimiento = `PED-HYO-${fechaStr}-${randomSuffix}`;

  const query = `
    INSERT INTO pedidos (
      codigo_seguimiento,
      cliente_nombre,
      cliente_telefono,
      cliente_email,
      direccion_texto,
      distrito,
      referencia,
      latitud,
      longitud,
      peso_kg,
      volumen_m3,
      ventana_inicio,
      ventana_fin,
      tiempo_servicio_min,
      prioridad,
      observaciones,
      usuario_id,
      estado
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, 'REGISTRADO'
    ) RETURNING *;
  `;

  const values = [
    codigoSeguimiento,
    validado.cliente_nombre,
    validado.cliente_telefono || null,
    validado.cliente_email || null,
    validado.direccion_texto,
    validado.distrito,
    validado.referencia || null,
    lat,
    lon,
    validado.peso_kg,
    validado.volumen_m3,
    validado.ventana_inicio,
    validado.ventana_fin,
    validado.tiempo_servicio_min,
    validado.prioridad,
    validado.observaciones || null,
    usuario ? usuario.id : null,
  ];

  const pedidoCreado = await auditService.ejecutarConAuditoria(
    async (client) => {
      const result = await client.query(query, values);
      return result.rows[0];
    },
    (pedido) => ({
      usuarioId: usuario ? usuario.id : null,
      usuarioEmail: usuario ? usuario.email : null,
      evento: 'PEDIDO_CREADO',
      recurso: 'pedidos',
      recursoId: pedido.id,
      resultado: 'EXITO',
      ipOrigen,
      detalles: { codigo_seguimiento: pedido.codigo_seguimiento, distrito: pedido.distrito },
    })
  );

  return {
    pedido: pedidoCreado,
    geocodificacion: geocodificadoInfo,
  };
}

// Green IT: el listado solo devuelve las columnas que pinta la interfaz (mapa, tabla y resumen).
// El detalle por ID (obtenerPedidoPorId) sigue devolviendo el registro completo.
const COLUMNAS_LISTADO = `p.id, p.codigo_seguimiento, p.cliente_nombre, p.cliente_telefono,
  p.direccion_texto, p.distrito, p.referencia, p.latitud, p.longitud, p.peso_kg, p.volumen_m3,
  p.ventana_inicio, p.ventana_fin, p.prioridad, p.estado, p.created_at`;

const LIMITE_POR_DEFECTO = 50;
const LIMITE_MAXIMO = 200;

/**
 * Normaliza los parámetros de paginación. Devuelve null si no se pidió página
 * (el mapa necesita todas las paradas, por eso la paginación es opcional).
 */
function normalizarPaginacion(filtros) {
  if (filtros.page === undefined) return null;
  const page = Math.max(parseInt(filtros.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(filtros.limit, 10) || LIMITE_POR_DEFECTO, 1), LIMITE_MAXIMO);
  return { page, limit, offset: (page - 1) * limit };
}

/**
 * Obtiene la lista de pedidos con filtros opcionales, incluyendo quién registró cada pedido.
 * Con `page` (y opcionalmente `limit`) devuelve { data, pagination }; sin `page`, un arreglo.
 */
async function listarPedidos(filtros = {}, usuario = null) {
  const params = [];
  const paginacion = normalizarPaginacion(filtros);
  let query = `
    SELECT ${COLUMNAS_LISTADO}, u.nombre_completo AS registrado_por${paginacion ? ', COUNT(*) OVER() AS total_filas' : ''}
    FROM pedidos p
    LEFT JOIN usuarios u ON u.id = p.usuario_id
    WHERE 1=1`;
  query += filtroPropietario(usuario, params);

  if (filtros.distrito) {
    params.push(`%${filtros.distrito}%`);
    query += ` AND p.distrito ILIKE $${params.length}`;
  }

  if (filtros.estado) {
    params.push(filtros.estado);
    query += ` AND p.estado = $${params.length}`;
  }

  query += ' ORDER BY p.created_at DESC';

  if (paginacion) {
    params.push(paginacion.limit, paginacion.offset);
    query += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;
  } else if (filtros.limit) {
    params.push(Math.min(parseInt(filtros.limit, 10) || LIMITE_MAXIMO, LIMITE_MAXIMO));
    query += ` LIMIT $${params.length}`;
  }

  const result = await db.query(query, params);
  if (!paginacion) return result.rows;

  const total = result.rows.length ? parseInt(result.rows[0].total_filas, 10) : 0;
  const data = result.rows.map(({ total_filas, ...pedido }) => pedido);
  return {
    data,
    pagination: {
      total,
      page: paginacion.page,
      limit: paginacion.limit,
      totalPages: Math.ceil(total / paginacion.limit),
    },
  };
}

/**
 * Obtiene estadísticas generales de los pedidos registrados (insumos para el motor VRP)
 */
async function obtenerEstadisticasPedidos(usuario = null) {
  const params = [];
  const query = `
    SELECT 
      COUNT(*) AS total_pedidos,
      COUNT(*) FILTER (WHERE p.estado = 'REGISTRADO') AS pendientes_planificar,
      COALESCE(SUM(p.peso_kg), 0) AS peso_total_kg,
      COALESCE(SUM(p.volumen_m3), 0) AS volumen_total_m3,
      MIN(p.ventana_inicio) AS primera_ventana,
      MAX(p.ventana_fin) AS ultima_ventana
    FROM pedidos p
    WHERE p.estado <> 'CANCELADO'${filtroPropietario(usuario, params)};
  `;

  const result = await db.query(query, params);
  return result.rows[0];
}

/**
 * Obtiene un pedido por su ID o código de seguimiento
 */
async function obtenerPedidoPorId(id, usuario = null) {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  const params = [id];
  const query = (isUuid
    ? 'SELECT * FROM pedidos p WHERE p.id = $1'
    : 'SELECT * FROM pedidos p WHERE p.codigo_seguimiento = $1') + filtroPropietario(usuario, params);

  const result = await db.query(query, params);
  return result.rows[0] || null;
}

async function actualizarPedido(id, datos, usuario = null, ipOrigen = null) {
  const cambios = PedidoActualizacionSchema.parse(datos);
  if (!UUID_REGEX.test(id)) return null;

  const esConductorSinOverride = usuario
    && usuario.rol === ROLES.CONDUCTOR
    && !tienePermisoUsuario(usuario, 'pedidos', 'crear')
    && !tienePermisoUsuario(usuario, 'pedidos', 'eliminar');

  if (esConductorSinOverride) {
    const camposPermitidos = Object.keys(cambios).every(k => k === 'estado' || k === 'observaciones');
    if (!camposPermitidos || (cambios.estado && !ESTADOS_CONDUCTOR.includes(cambios.estado))) {
      const error = new Error('El rol CONDUCTOR solo puede actualizar el estado de entrega (EN_RUTA o ENTREGADO) y observaciones');
      error.status = 403;
      throw error;
    }
  }

  return auditService.ejecutarConAuditoria(
    async (client) => {
      const checkParams = [id];
      const checkQuery = `SELECT * FROM pedidos p WHERE p.id = $1${filtroPropietario(usuario, checkParams)};`;
      const actualRes = await client.query(checkQuery, checkParams);
      const actual = actualRes.rows[0];
      if (!actual) return null;

      const nuevaInicio = cambios.ventana_inicio || actual.ventana_inicio;
      const nuevaFin = cambios.ventana_fin || actual.ventana_fin;
      if (String(nuevaFin).slice(0, 5) <= String(nuevaInicio).slice(0, 5)) {
        const error = new Error('La ventana de fin debe ser posterior a la ventana de inicio');
        error.status = 400;
        throw error;
      }

      const camposMapeables = [
        'cliente_nombre', 'cliente_telefono', 'cliente_email', 'direccion_texto', 'distrito',
        'referencia', 'latitud', 'longitud', 'peso_kg', 'volumen_m3',
        'ventana_inicio', 'ventana_fin', 'tiempo_servicio_min', 'prioridad', 'estado', 'observaciones',
      ];
      const sets = ['updated_at = CURRENT_TIMESTAMP'];
      const vals = [id];

      for (const campo of camposMapeables) {
        if (cambios[campo] !== undefined) {
          vals.push(cambios[campo] === '' ? null : cambios[campo]);
          sets.push(`${campo} = $${vals.length}`);
        }
      }

      const updateQuery = `UPDATE pedidos SET ${sets.join(', ')} WHERE id = $1 RETURNING *;`;
      const res = await client.query(updateQuery, vals);
      return res.rows[0] || null;
    },
    (actualizado) => (actualizado ? {
      usuarioId: usuario ? usuario.id : null,
      usuarioEmail: usuario ? usuario.email : null,
      evento: 'PEDIDO_ACTUALIZADO',
      recurso: 'pedidos',
      recursoId: actualizado.id,
      resultado: 'EXITO',
      ipOrigen,
      detalles: {
        codigo_seguimiento: actualizado.codigo_seguimiento,
        estado: actualizado.estado,
        campos_editados: Object.keys(cambios),
      },
    } : null)
  );
}

/**
 * Elimina o cancela un pedido
 */
async function cancelarPedido(id, usuario = null, ipOrigen = null) {
  if (!UUID_REGEX.test(id)) return null;
  const params = [id];
  const query = `
    UPDATE pedidos p
    SET estado = 'CANCELADO', updated_at = CURRENT_TIMESTAMP 
    WHERE p.id = $1${filtroPropietario(usuario, params)}
    RETURNING *;
  `;
  return auditService.ejecutarConAuditoria(
    async (client) => {
      const result = await client.query(query, params);
      return result.rows[0] || null;
    },
    (cancelado) => (cancelado ? {
      usuarioId: usuario ? usuario.id : null,
      usuarioEmail: usuario ? usuario.email : null,
      evento: 'PEDIDO_CANCELADO',
      recurso: 'pedidos',
      recursoId: cancelado.id,
      resultado: 'EXITO',
      ipOrigen,
      detalles: { codigo_seguimiento: cancelado.codigo_seguimiento, distrito: cancelado.distrito },
    } : null)
  );
}

/**
 * Eliminación física de un pedido (solo ADMIN)
 */
async function eliminarPedido(id, usuario = null, ipOrigen = null) {
  if (!UUID_REGEX.test(id)) return null;
  return auditService.ejecutarConAuditoria(
    async (client) => {
      const result = await client.query('DELETE FROM pedidos WHERE id = $1 RETURNING *;', [id]);
      return result.rows[0] || null;
    },
    (eliminado) => (eliminado ? {
      usuarioId: usuario ? usuario.id : null,
      usuarioEmail: usuario ? usuario.email : null,
      evento: 'PEDIDO_ELIMINADO',
      recurso: 'pedidos',
      recursoId: eliminado.id,
      resultado: 'EXITO',
      ipOrigen,
      detalles: { codigo_seguimiento: eliminado.codigo_seguimiento, cliente: eliminado.cliente_nombre },
    } : null)
  );
}

module.exports = {
  PedidoSchema,
  PedidoActualizacionSchema,
  crearPedido,
  listarPedidos,
  obtenerEstadisticasPedidos,
  obtenerPedidoPorId,
  actualizarPedido,
  cancelarPedido,
  eliminarPedido,
};
