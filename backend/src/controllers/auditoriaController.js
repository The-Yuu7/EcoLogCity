const auditService = require('../services/auditService');

async function handleListarAuditoria(req, res) {
  try {
    const { evento, recurso, resultado, limit } = req.query;
    const registros = await auditService.listarAuditoria({ evento, recurso, resultado, limit });
    return res.status(200).json({
      ok: true,
      total: registros.length,
      data: registros,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error.message || 'Error al consultar el registro de auditoría',
    });
  }
}

module.exports = {
  handleListarAuditoria,
};
