const authService = require('../services/authService');
const auditService = require('../services/auditService');
const { PERMISOS_POR_ROL, RECURSOS_Y_ACCIONES, tienePermisoUsuario } = require('../utils/auth');
const { ZodError } = require('zod');

async function handleLogin(req, res) {
  const ipOrigen = auditService.obtenerIpCliente(req);
  const emailIntentado = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : null;

  try {
    const sesion = await authService.iniciarSesion(req.body);
    if (!sesion) {
      const estado = req.rateLimitLogin ? req.rateLimitLogin.registrarFallo() : null;
      await auditService.registrarEvento({
        usuarioEmail: emailIntentado,
        evento: 'LOGIN_FALLIDO',
        recurso: 'auth',
        resultado: 'FALLO',
        ipOrigen,
        detalles: estado ? { intentos_consecutivos: estado.fallos, bloqueado: estado.bloqueado } : {},
      });
      return res.status(401).json({
        ok: false,
        error: 'Correo o contraseña incorrectos',
      });
    }

    if (req.rateLimitLogin) req.rateLimitLogin.registrarExito();
    await auditService.registrarEvento({
      usuarioId: sesion.usuario.id,
      usuarioEmail: sesion.usuario.email,
      evento: 'LOGIN_EXITOSO',
      recurso: 'auth',
      recursoId: sesion.usuario.id,
      resultado: 'EXITO',
      ipOrigen,
      detalles: { rol: sesion.usuario.rol },
    });

    return res.status(200).json({
      ok: true,
      mensaje: 'Inicio de sesión exitoso',
      data: sesion,
    });
  } catch (error) {
    if (req.rateLimitLogin) req.rateLimitLogin.liberar();
    if (error instanceof ZodError) {
      return res.status(400).json({
        ok: false,
        error: 'Error de validación de datos',
        detalles: error.errors.map(e => ({ campo: e.path.join('.'), mensaje: e.message })),
      });
    }
    console.error('❌ Error inesperado en login:', error.message);
    return res.status(500).json({
      ok: false,
      error: 'Error interno al iniciar sesión',
    });
  }
}

function handleSesionActual(req, res) {
  return res.status(200).json({
    ok: true,
    data: req.usuario,
  });
}

function handlePermisos(req, res) {
  return res.status(200).json({
    ok: true,
    data: {
      rol: req.usuario.rol,
      permisos: req.usuario.permisos,
      permisos_personalizados: req.usuario.permisos_personalizados || null,
      recursos: RECURSOS_Y_ACCIONES,
      matriz: tienePermisoUsuario(req.usuario, 'usuarios', 'leer') ? PERMISOS_POR_ROL : undefined,
    },
  });
}

module.exports = {
  handleLogin,
  handleSesionActual,
  handlePermisos,
};
