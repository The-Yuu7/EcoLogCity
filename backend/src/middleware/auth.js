const db = require('../config/db');
const { verifyToken, resolverPermisosUsuario, tienePermisoUsuario } = require('../utils/auth');
const auditService = require('../services/auditService');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Exige un token Bearer válido y deja los datos de sesión y permisos efectivos en req.usuario.
 * Para cuentas registradas en PostgreSQL (UUID), sincroniza rol, estado y permisos personalizados vigentes.
 */
async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({
      ok: false,
      error: 'Sesión no válida o expirada. Inicie sesión nuevamente.',
    });
  }

  let rol = payload.rol;
  let permisosPersonalizados = payload.permisos_personalizados || null;
  let permisos = payload.permisos || resolverPermisosUsuario(rol, permisosPersonalizados);

  if (UUID_REGEX.test(String(payload.sub || ''))) {
    try {
      const dbRes = await db.query(
        'SELECT rol, activo, permisos_personalizados FROM usuarios WHERE id = $1',
        [payload.sub]
      );
      if (dbRes.rows[0]) {
        if (!dbRes.rows[0].activo) {
          return res.status(401).json({
            ok: false,
            error: 'Su cuenta se encuentra desactivada. Contacte al administrador.',
          });
        }
        rol = dbRes.rows[0].rol;
        permisosPersonalizados = dbRes.rows[0].permisos_personalizados || null;
        permisos = resolverPermisosUsuario(rol, permisosPersonalizados);
      }
    } catch {
      // Modo contingencia / pruebas sin BD: conserva los permisos firmados en el JWT
    }
  }

  req.usuario = {
    id: payload.sub,
    nombre: payload.nombre,
    email: payload.email,
    rol,
    permisos,
    permisos_personalizados: permisosPersonalizados,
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
 * Restringe la ruta según los permisos efectivos del usuario (rol + permisos personalizados).
 */
function requirePermission(recurso, accion) {
  return (req, res, next) => {
    if (!req.usuario || !tienePermisoUsuario(req.usuario, recurso, accion)) {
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
