const db = require('../config/db');
const auditService = require('./auditService');
const { z } = require('zod');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const VehiculoSchema = z.object({
  placa: z.string().trim().min(6, 'La placa es obligatoria').max(10).transform(p => p.toUpperCase()),
  marca: z.string().trim().min(2, 'La marca es obligatoria'),
  modelo: z.string().trim().min(1, 'El modelo es obligatorio'),
  tipo_vehiculo: z.enum(['CAMIONETA', 'FURGON_MEDIANO', 'FURGON_GRANDE']).default('FURGON_MEDIANO'),
  capacidad_peso_kg: z.number().positive('La capacidad de peso debe ser mayor a 0'),
  capacidad_volumen_m3: z.number().positive('La capacidad de volumen debe ser mayor a 0'),
  consumo_gal_km: z.number().positive('El consumo debe ser mayor a 0').default(0.12),
  tipo_combustible: z.enum(['DIESEL', 'GNV']).default('DIESEL'),
});

const VehiculoActualizacionSchema = VehiculoSchema.partial().extend({
  activo: z.boolean().optional(),
}).refine(d => Object.keys(d).length > 0, {
  message: 'Indique al menos un campo para actualizar el vehículo',
});

/**
 * Lista la flota. Por defecto solo vehículos activos (los que usa el motor VRP).
 */
async function listarVehiculos({ incluirInactivos = false } = {}) {
  const query = incluirInactivos
    ? 'SELECT * FROM vehiculos ORDER BY activo DESC, capacidad_peso_kg DESC;'
    : 'SELECT * FROM vehiculos WHERE activo = true ORDER BY capacidad_peso_kg DESC;';
  const result = await db.query(query);
  return result.rows;
}

async function crearVehiculo(datos, usuario = null, ipOrigen = null) {
  const v = VehiculoSchema.parse(datos);
  return auditService.ejecutarConAuditoria(
    async (client) => {
      const result = await client.query(
        `INSERT INTO vehiculos (placa, marca, modelo, tipo_vehiculo, capacidad_peso_kg, capacidad_volumen_m3, consumo_gal_km, tipo_combustible)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *;`,
        [v.placa, v.marca, v.modelo, v.tipo_vehiculo, v.capacidad_peso_kg, v.capacidad_volumen_m3, v.consumo_gal_km, v.tipo_combustible]
      );
      return result.rows[0];
    },
    (vehiculo) => ({
      usuarioId: usuario ? usuario.id : null,
      usuarioEmail: usuario ? usuario.email : null,
      evento: 'VEHICULO_CREADO',
      recurso: 'vehiculos',
      recursoId: vehiculo.id,
      resultado: 'EXITO',
      ipOrigen,
      detalles: { placa: vehiculo.placa, tipo_combustible: vehiculo.tipo_combustible },
    })
  );
}

async function actualizarVehiculo(id, datos, usuario = null, ipOrigen = null) {
  const cambios = VehiculoActualizacionSchema.parse(datos);
  if (!UUID_REGEX.test(id)) return null;

  return auditService.ejecutarConAuditoria(
    async (client) => {
      const sets = [];
      const vals = [id];
      for (const [campo, valor] of Object.entries(cambios)) {
        if (valor !== undefined) {
          vals.push(valor);
          sets.push(`${campo} = $${vals.length}`);
        }
      }
      const result = await client.query(
        `UPDATE vehiculos SET ${sets.join(', ')} WHERE id = $1 RETURNING *;`,
        vals
      );
      return result.rows[0] || null;
    },
    (vehiculo) => (vehiculo ? {
      usuarioId: usuario ? usuario.id : null,
      usuarioEmail: usuario ? usuario.email : null,
      evento: 'VEHICULO_ACTUALIZADO',
      recurso: 'vehiculos',
      recursoId: vehiculo.id,
      resultado: 'EXITO',
      ipOrigen,
      detalles: { placa: vehiculo.placa, campos_editados: Object.keys(cambios) },
    } : null)
  );
}

/**
 * Activa o da de baja un vehículo (no se elimina para conservar el historial de rutas)
 */
async function cambiarEstadoVehiculo(id, activo, usuario = null, ipOrigen = null) {
  if (!UUID_REGEX.test(id)) return null;
  return auditService.ejecutarConAuditoria(
    async (client) => {
      const result = await client.query(
        'UPDATE vehiculos SET activo = $2 WHERE id = $1 RETURNING *;',
        [id, activo]
      );
      return result.rows[0] || null;
    },
    (vehiculo) => (vehiculo ? {
      usuarioId: usuario ? usuario.id : null,
      usuarioEmail: usuario ? usuario.email : null,
      evento: 'VEHICULO_ESTADO_ACTUALIZADO',
      recurso: 'vehiculos',
      recursoId: vehiculo.id,
      resultado: 'EXITO',
      ipOrigen,
      detalles: { placa: vehiculo.placa, activo: vehiculo.activo },
    } : null)
  );
}

async function eliminarVehiculo(id, usuario = null, ipOrigen = null) {
  if (!UUID_REGEX.test(id)) return null;
  return auditService.ejecutarConAuditoria(
    async (client) => {
      const result = await client.query('DELETE FROM vehiculos WHERE id = $1 RETURNING *;', [id]);
      return result.rows[0] || null;
    },
    (vehiculo) => (vehiculo ? {
      usuarioId: usuario ? usuario.id : null,
      usuarioEmail: usuario ? usuario.email : null,
      evento: 'VEHICULO_ELIMINADO',
      recurso: 'vehiculos',
      recursoId: vehiculo.id,
      resultado: 'EXITO',
      ipOrigen,
      detalles: { placa: vehiculo.placa },
    } : null)
  );
}

module.exports = {
  VehiculoSchema,
  VehiculoActualizacionSchema,
  listarVehiculos,
  crearVehiculo,
  actualizarVehiculo,
  cambiarEstadoVehiculo,
  eliminarVehiculo,
};
