const vehiculoService = require('../services/vehiculoService');
const auditService = require('../services/auditService');
const { ZodError } = require('zod');
const { tienePermisoUsuario } = require('../utils/auth');
const { planificarAutomaticamente } = require('../services/rutaService');

async function handleListarVehiculos(req, res) {
  try {
    const incluirInactivos = req.query.todos === 'true' && tienePermisoUsuario(req.usuario, 'vehiculos', 'editar');
    const vehiculos = await vehiculoService.listarVehiculos({ incluirInactivos });
    return res.status(200).json({ ok: true, total: vehiculos.length, data: vehiculos });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
}

async function handleCrearVehiculo(req, res) {
  try {
    const vehiculo = await vehiculoService.crearVehiculo(req.body, req.usuario, auditService.obtenerIpCliente(req));
    await planificarAutomaticamente('vehículo registrado');
    return res.status(201).json({ ok: true, mensaje: 'Vehículo registrado en la flota', data: vehiculo });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        ok: false,
        error: 'Error de validación de datos',
        detalles: error.errors.map(e => ({ campo: e.path.join('.'), mensaje: e.message })),
      });
    }
    if (error.code === '23505') {
      return res.status(409).json({ ok: false, error: 'Ya existe un vehículo con esa placa' });
    }
    return res.status(500).json({ ok: false, error: error.message });
  }
}

async function handleActualizarVehiculo(req, res) {
  try {
    const vehiculo = await vehiculoService.actualizarVehiculo(
      req.params.id,
      req.body,
      req.usuario,
      auditService.obtenerIpCliente(req)
    );
    if (!vehiculo) {
      return res.status(404).json({ ok: false, error: 'Vehículo no encontrado' });
    }
    await planificarAutomaticamente('vehículo actualizado');
    return res.status(200).json({ ok: true, mensaje: 'Vehículo actualizado', data: vehiculo });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        ok: false,
        error: 'Error de validación de datos',
        detalles: error.errors.map(e => ({ campo: e.path.join('.'), mensaje: e.message })),
      });
    }
    if (error.code === '23505') {
      return res.status(409).json({ ok: false, error: 'Ya existe un vehículo con esa placa' });
    }
    return res.status(500).json({ ok: false, error: error.message });
  }
}

async function handleCambiarEstadoVehiculo(req, res) {
  try {
    if (typeof req.body.activo !== 'boolean') {
      return res.status(400).json({ ok: false, error: 'El campo "activo" debe ser true o false' });
    }
    const vehiculo = await vehiculoService.cambiarEstadoVehiculo(
      req.params.id,
      req.body.activo,
      req.usuario,
      auditService.obtenerIpCliente(req)
    );
    if (!vehiculo) {
      return res.status(404).json({ ok: false, error: 'Vehículo no encontrado' });
    }
    await planificarAutomaticamente(vehiculo.activo ? 'vehículo reactivado' : 'vehículo dado de baja');
    return res.status(200).json({ ok: true, data: vehiculo });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
}

async function handleEliminarVehiculo(req, res) {
  try {
    const eliminado = await vehiculoService.eliminarVehiculo(
      req.params.id,
      req.usuario,
      auditService.obtenerIpCliente(req)
    );
    if (!eliminado) {
      return res.status(404).json({ ok: false, error: 'Vehículo no encontrado' });
    }
    await planificarAutomaticamente('vehículo eliminado');
    return res.status(200).json({ ok: true, mensaje: 'Vehículo eliminado de la flota', data: eliminado });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error.message });
  }
}

module.exports = {
  handleListarVehiculos,
  handleCrearVehiculo,
  handleActualizarVehiculo,
  handleCambiarEstadoVehiculo,
  handleEliminarVehiculo,
};
