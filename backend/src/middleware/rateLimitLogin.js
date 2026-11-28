const auditService = require('../services/auditService');

const MAX_INTENTOS_FALLIDOS = 5;
const VENTANA_BLOQUEO_MS = 15 * 60 * 1000; // 15 minutos
const MAX_INTENTOS_POR_IP = 30;
const MAX_ENTRADAS_MEMORIA = 10000;

function formatearEspera(segundos) {
  if (segundos >= 60) {
    const minutos = Math.ceil(segundos / 60);
    return `${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}`;
  }
  return `${segundos} ${segundos === 1 ? 'segundo' : 'segundos'}`;
}

function crearLoginRateLimiter({
  maxIntentos = MAX_INTENTOS_FALLIDOS,
  maxIntentosIp = MAX_INTENTOS_POR_IP,
  ventanaMs = VENTANA_BLOQUEO_MS,
} = {}) {
  const registrosCuenta = new Map();
  const registrosIp = new Map();

  function limpiarSiExpiro(mapa, clave, ahora) {
    const entrada = mapa.get(clave);
    if (!entrada) return null;
    const expirado = entrada.bloqueadoHasta > 0
      ? entrada.bloqueadoHasta <= ahora
      : (ahora - entrada.ultimoIntento > ventanaMs && entrada.enCurso === 0);
    if (expirado) {
      mapa.delete(clave);
      return null;
    }
    return entrada;
  }

  function obtenerOCrear(mapa, clave, ahora) {
    let entrada = limpiarSiExpiro(mapa, clave, ahora);
    if (!entrada) {
      if (mapa.size >= MAX_ENTRADAS_MEMORIA) {
        const primeraClave = mapa.keys().next().value;
        if (primeraClave !== undefined) mapa.delete(primeraClave);
      }
      entrada = { fallos: 0, enCurso: 0, bloqueadoHasta: 0, ultimoIntento: ahora };
      mapa.set(clave, entrada);
    }
    return entrada;
  }

  function responderBloqueo(res, retryAfterSeconds, bloqueadoHastaMs, email, ip) {
    res.setHeader('Retry-After', String(retryAfterSeconds));
    res.setHeader('X-RateLimit-Limit', String(maxIntentos));
    res.setHeader('X-RateLimit-Remaining', '0');
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(bloqueadoHastaMs / 1000)));

    auditService.registrarEvento({
      usuarioEmail: email || null,
      evento: 'LOGIN_BLOQUEADO',
      recurso: 'auth',
      resultado: 'BLOQUEADO',
      ipOrigen: ip,
      detalles: { motivo: 'rate_limit_excedido', retry_after_seconds: retryAfterSeconds },
    });

    return res.status(429).json({
      ok: false,
      error: `Demasiados intentos fallidos consecutivos. Por seguridad, espere ${formatearEspera(retryAfterSeconds)} antes de volver a intentarlo.`,
      retryAfterSeconds,
      bloqueadoHasta: new Date(bloqueadoHastaMs).toISOString(),
    });
  }

  function middleware(req, res, next) {
    const ahora = Date.now();
    const ip = auditService.obtenerIpCliente(req) || 'desconocida';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const claveCuenta = `${ip}::${email || '__sin_correo__'}`;

    const entradaCuenta = obtenerOCrear(registrosCuenta, claveCuenta, ahora);
    const entradaIp = obtenerOCrear(registrosIp, ip, ahora);

    // 1. Si ya alcanzó el bloqueo en la ventana actual
    if (entradaCuenta.bloqueadoHasta > ahora) {
      const retryAfter = Math.max(1, Math.ceil((entradaCuenta.bloqueadoHasta - ahora) / 1000));
      return responderBloqueo(res, retryAfter, entradaCuenta.bloqueadoHasta, email, ip);
    }
    if (entradaIp.bloqueadoHasta > ahora) {
      const retryAfter = Math.max(1, Math.ceil((entradaIp.bloqueadoHasta - ahora) / 1000));
      return responderBloqueo(res, retryAfter, entradaIp.bloqueadoHasta, email, ip);
    }

    // 2. Resiliencia ante ráfagas concurrentes: evita que >5 peticiones en vuelo saturen scrypt/BD
    if (entradaCuenta.fallos + entradaCuenta.enCurso >= maxIntentos) {
      const bloqueadoHasta = ahora + ventanaMs;
      entradaCuenta.bloqueadoHasta = bloqueadoHasta;
      const retryAfter = Math.max(1, Math.ceil(ventanaMs / 1000));
      return responderBloqueo(res, retryAfter, bloqueadoHasta, email, ip);
    }
    if (entradaIp.fallos + entradaIp.enCurso >= maxIntentosIp) {
      const bloqueadoHasta = ahora + ventanaMs;
      entradaIp.bloqueadoHasta = bloqueadoHasta;
      const retryAfter = Math.max(1, Math.ceil(ventanaMs / 1000));
      return responderBloqueo(res, retryAfter, bloqueadoHasta, email, ip);
    }

    entradaCuenta.enCurso += 1;
    entradaCuenta.ultimoIntento = ahora;
    entradaIp.enCurso += 1;
    entradaIp.ultimoIntento = ahora;

    let finalizado = false;
    function liberarEnCurso() {
      if (finalizado) return;
      finalizado = true;
      entradaCuenta.enCurso = Math.max(0, entradaCuenta.enCurso - 1);
      entradaIp.enCurso = Math.max(0, entradaIp.enCurso - 1);
    }

    res.once('finish', liberarEnCurso);
    res.once('close', liberarEnCurso);

    req.rateLimitLogin = {
      ip,
      email,
      registrarExito() {
        liberarEnCurso();
        registrosCuenta.delete(claveCuenta);
        // Al lograr un login legítimo desde esta IP, reducimos su contador acumulado
        if (entradaIp.fallos > 0) {
          entradaIp.fallos = 0;
          entradaIp.bloqueadoHasta = 0;
        }
        res.setHeader('X-RateLimit-Limit', String(maxIntentos));
        res.setHeader('X-RateLimit-Remaining', String(maxIntentos));
      },
      registrarFallo() {
        liberarEnCurso();
        const instante = Date.now();
        entradaCuenta.fallos += 1;
        entradaCuenta.ultimoIntento = instante;
        entradaIp.fallos += 1;
        entradaIp.ultimoIntento = instante;

        if (entradaCuenta.fallos >= maxIntentos) {
          entradaCuenta.bloqueadoHasta = instante + ventanaMs;
        }
        if (entradaIp.fallos >= maxIntentosIp) {
          entradaIp.bloqueadoHasta = instante + ventanaMs;
        }

        const restantes = Math.max(0, maxIntentos - entradaCuenta.fallos);
        res.setHeader('X-RateLimit-Limit', String(maxIntentos));
        res.setHeader('X-RateLimit-Remaining', String(restantes));
        if (entradaCuenta.bloqueadoHasta > instante) {
          res.setHeader('Retry-After', String(Math.ceil(ventanaMs / 1000)));
        }
        return {
          fallos: entradaCuenta.fallos,
          restantes,
          bloqueado: entradaCuenta.bloqueadoHasta > instante,
        };
      },
      liberar() {
        liberarEnCurso();
      },
    };

    return next();
  }

  function resetear() {
    registrosCuenta.clear();
    registrosIp.clear();
  }

  function estado(ip, email) {
    const clave = `${ip}::${String(email || '').trim().toLowerCase() || '__sin_correo__'}`;
    return registrosCuenta.get(clave) || null;
  }

  return {
    middleware,
    resetear,
    estado,
    maxIntentos,
    ventanaMs,
  };
}

const loginRateLimiter = crearLoginRateLimiter({
  maxIntentos: parseInt(process.env.LOGIN_MAX_ATTEMPTS || '', 10) || MAX_INTENTOS_FALLIDOS,
  ventanaMs: parseInt(process.env.LOGIN_LOCKOUT_MS || '', 10) || VENTANA_BLOQUEO_MS,
});

module.exports = {
  MAX_INTENTOS_FALLIDOS,
  VENTANA_BLOQUEO_MS,
  crearLoginRateLimiter,
  loginRateLimiter,
  loginRateLimitMiddleware: loginRateLimiter.middleware,
  resetearRateLimitLogin: loginRateLimiter.resetear,
};
