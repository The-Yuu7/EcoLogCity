const { verifyToken, obtenerPermisosDeRol, tienePermiso } = require('../utils/auth');
const auditService = require('../services/auditService');

/**
 * Exige un token Bearer válido y deja los datos de sesión y permisos en req.usuario
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({
      ok: false,
      error: 'Sesión no válida o expirada. Inicie sesión nuevamente.',
    });
  }

  req.usuario = {
    id: payload.sub,
    nombre: payload.nombre,
    email: payload.email,
    rol: payload.rol,
    permisos: obtenerPermisosDeRol(payload.rol),
  };
  return next();
}

/**
 * Restringe la ruta a los roles indicados (usar después de requireAuth)
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      return res.status(403).json({
        ok: false,
        error: 'No tiene permisos para realizar esta acción',
      });
    }
    return next();
  };
}

/**
 * Restringe la ruta según la matriz RBAC por recurso y acción CRUD (leer, crear, editar, eliminar).
 */
function requirePermission(recurso, accion) {
  return (req, res, next) => {
    if (!req.usuario || !tienePermiso(req.usuario.rol, recurso, accion)) {
      if (req.usuario) {
        auditService.registrarEvento({
          usuarioId: req.usuario.id,
          usuarioEmail: req.usuario.email,
          evento: 'ACCESO_DENEGADO',
          recurso,
          resultado: 'BLOQUEADO',
          ipOrigen: auditService.obtenerIpCliente(req),
          detalles: { rol: req.usuario.rol, accion_solicitada: accion, ruta: req.originalUrl },
        });
      }
      return res.status(403).json({
        ok: false,
        error: `No tiene permisos para ${accion} en ${recurso}`,
        recurso,
        accion,
      });
    }
    return next();
  };
}

module.exports = {
  requireAuth,
  requireRole,
  requirePermission,
};
