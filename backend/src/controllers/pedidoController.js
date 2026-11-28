const pedidoService = require('../services/pedidoService');
const auditService = require('../services/auditService');
const { ZodError } = require('zod');
const { planificarAutomaticamente } = require('../services/rutaService');

async function handleCrearPedido(req, res) {
  try {
    const resultado = await pedidoService.crearPedido(req.body, req.usuario, auditService.obtenerIpCliente(req));
    // Las rutas se replanifican solas con cada pedido nuevo (US-015)
    await planificarAutomaticamente('pedido registrado');
    const pedido = await pedidoService.obtenerPedidoPorId(resultado.pedido.id) || resultado.pedido;
    return res.status(201).json({
      ok: true,
      mensaje: 'Pedido registrado con éxito',
      data: pedido,
      geocodificacion: resultado.geocodificacion,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        ok: false,
        error: 'Error de validación de datos',
        detalles: error.errors.map(e => ({ campo: e.path.join('.'), mensaje: e.message })),
      });
    }
    return res.status(500).json({
      ok: false,
      error: error.message || 'Error al procesar el pedido',
    });
  }
}

async function handleListarPedidos(req, res) {
  try {
    const { distrito, estado, limit, page } = req.query;
    const resultado = await pedidoService.listarPedidos({ distrito, estado, limit, page }, req.usuario);
    if (Array.isArray(resultado)) {
      return res.status(200).json({ ok: true, total: resultado.length, data: resultado });
    }
    return res.status(200).json({
      ok: true,
      total: resultado.pagination.total,
      data: resultado.data,
      pagination: resultado.pagination,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error.message || 'Error al consultar pedidos',
    });
  }
}

async function handleObtenerStats(req, res) {
  try {
    const stats = await pedidoService.obtenerEstadisticasPedidos(req.usuario);
    return res.status(200).json({
      ok: true,
      data: stats,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error.message || 'Error al obtener estadísticas',
    });
  }
}

async function handleObtenerPedidoPorId(req, res) {
  try {
    const pedido = await pedidoService.obtenerPedidoPorId(req.params.id, req.usuario);
    if (!pedido) {
      return res.status(404).json({
        ok: false,
        error: 'Pedido no encontrado',
      });
    }
    return res.status(200).json({
      ok: true,
      data: pedido,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
}

async function handleActualizarPedido(req, res) {
  try {
    const actualizado = await pedidoService.actualizarPedido(
      req.params.id,
      req.body,
      req.usuario,
      auditService.obtenerIpCliente(req)
    );
    if (!actualizado) {
      return res.status(404).json({ ok: false, error: 'Pedido no encontrado' });
    }
    await planificarAutomaticamente('pedido actualizado');
    const pedido = await pedidoService.obtenerPedidoPorId(actualizado.id, req.usuario) || actualizado;
    return res.status(200).json({
      ok: true,
      mensaje: 'Pedido actualizado correctamente',
      data: pedido,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        ok: false,
        error: 'Error de validación de datos',
        detalles: error.errors.map(e => ({ campo: e.path.join('.'), mensaje: e.message })),
      });
    }
    return res.status(error.status || 500).json({
      ok: false,
      error: error.message || 'Error al actualizar el pedido',
    });
  }
}

async function handleCancelarPedido(req, res) {
  try {
    const cancelado = await pedidoService.cancelarPedido(req.params.id, req.usuario, auditService.obtenerIpCliente(req));
    if (!cancelado) {
      return res.status(404).json({
        ok: false,
        error: 'Pedido no encontrado para cancelar',
      });
    }
    await planificarAutomaticamente('pedido cancelado');
    return res.status(200).json({
      ok: true,
      mensaje: 'Pedido cancelado correctamente',
      data: cancelado,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
}

async function handleEliminarPedido(req, res) {
  try {
    const eliminado = await pedidoService.eliminarPedido(req.params.id, req.usuario, auditService.obtenerIpCliente(req));
    if (!eliminado) {
      return res.status(404).json({
        ok: false,
        error: 'Pedido no encontrado para eliminar',
      });
    }
    await planificarAutomaticamente('pedido eliminado');
    return res.status(200).json({
      ok: true,
      mensaje: 'Pedido eliminado definitivamente',
      data: eliminado,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
}

module.exports = {
  handleCrearPedido,
  handleListarPedidos,
  handleObtenerStats,
  handleObtenerPedidoPorId,
  handleActualizarPedido,
  handleCancelarPedido,
  handleEliminarPedido,
};
