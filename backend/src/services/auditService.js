const db = require('../config/db');

const CLAVES_SENSIBLES = /password|clave|secret|token|authorization|cookie|hash/i;
const PATRON_JWT = /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

/**
 * Obtiene la IP de origen normalizada desde Express (compatible con trust proxy).
 */
function obtenerIpCliente(req) {
  if (!req) return null;
  const forwarded = req.headers && req.headers['x-forwarded-for'];
  const raw = (typeof forwarded === 'string' && forwarded.split(',')[0].trim())
    || req.ip
    || (req.socket && req.socket.remoteAddress)
    || null;
  if (!raw) return null;
  return String(raw).replace(/^::ffff:/, '').slice(0, 64);
}

/**
 * Elimina o redacta recursivamente credenciales, hashes y tokens JWT (OWASP A09).
 */
function sanitizarDetalles(valor, profundidad = 0) {
  if (profundidad > 4 || valor === null || valor === undefined) return valor;
  if (typeof valor === 'string') {
    return PATRON_JWT.test(valor.trim()) ? '[REDACTADO]' : valor.slice(0, 500);
  }
  if (Array.isArray(valor)) {
    return valor.slice(0, 20).map(item => sanitizarDetalles(item, profundidad + 1));
  }
  if (typeof valor === 'object') {
    const limpio = {};
    for (const [clave, val] of Object.entries(valor)) {
      if (CLAVES_SENSIBLES.test(clave)) {
        limpio[clave] = '[REDACTADO]';
      } else {
        limpio[clave] = sanitizarDetalles(val, profundidad + 1);
      }
    }
    return limpio;
  }
  return valor;
}

/**
 * Registra un evento en la tabla append-only `audit_log` con marca temporal UTC.
 * Si se pasa un cliente transaccional (`client`), participa en esa transacción;
 * de lo contrario usa el pool general sin interrumpir la operación ante fallos de BD.
 */
async function registrarEvento({
  usuarioId = null,
  usuarioEmail = null,
  evento,
  recurso,
  recursoId = null,
  resultado = 'EXITO',
  ipOrigen = null,
  detalles = {},
}, client = null) {
  const executor = client || db;
  const emailLimpio = typeof usuarioEmail === 'string' && usuarioEmail.trim()
    ? usuarioEmail.trim().toLowerCase().slice(0, 150)
    : null;
  const detallesSeguros = sanitizarDetalles(detalles || {});

  const query = `
    INSERT INTO audit_log (
      usuario_id, usuario_email, evento, recurso, recurso_id, resultado, ip_origen, detalles
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
    RETURNING id, usuario_id, usuario_email, evento, recurso, recurso_id, resultado, ip_origen, detalles, created_at;
  `;
  const params = [
    usuarioId ? String(usuarioId).slice(0, 100) : null,
    emailLimpio,
    String(evento).slice(0, 80),
    String(recurso).slice(0, 60),
    recursoId !== null && recursoId !== undefined ? String(recursoId).slice(0, 100) : null,
    resultado,
    ipOrigen ? String(ipOrigen).slice(0, 64) : null,
    JSON.stringify(detallesSeguros),
  ];

  if (client) {
    const res = await executor.query(query, params);
    return res.rows[0] || null;
  }

  try {
    const res = await executor.query(query, params);
    return res.rows[0] || null;
  } catch (err) {
    console.warn('⚠️ No se pudo registrar evento de auditoría:', err.message);
    return null;
  }
}

/**
 * Ejecuta una mutación y su registro de auditoría dentro de la misma transacción PostgreSQL.
 */
async function ejecutarConAuditoria(trabajoFn, construirEventoFn) {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const resultado = await trabajoFn(client);
    const eventoData = construirEventoFn(resultado);
    if (eventoData) {
      await registrarEvento(eventoData, client);
    }
    await client.query('COMMIT');
    return resultado;
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // ignorar error de rollback si la conexión ya cerró
    }
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Consulta los registros de auditoría (solo administrador).
 */
async function listarAuditoria({ evento, recurso, resultado, limit = 50 } = {}) {
  const params = [];
  let query = `
    SELECT id, usuario_id, usuario_email, evento, recurso, recurso_id, resultado, ip_origen, detalles, created_at
    FROM audit_log
    WHERE 1=1
  `;

  if (evento) {
    params.push(evento);
    query += ` AND evento = $${params.length}`;
  }
  if (recurso) {
    params.push(recurso);
    query += ` AND recurso = $${params.length}`;
  }
  if (resultado) {
    params.push(resultado);
    query += ` AND resultado = $${params.length}`;
  }

  const limiteSeguro = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);
  params.push(limiteSeguro);
  query += ` ORDER BY created_at DESC LIMIT $${params.length}`;

  const res = await db.query(query, params);
  return res.rows;
}

module.exports = {
  obtenerIpCliente,
  sanitizarDetalles,
  registrarEvento,
  ejecutarConAuditoria,
  listarAuditoria,
};
