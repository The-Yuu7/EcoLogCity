const request = require('supertest');
const app = require('../src/app');
const { pool } = require('../src/config/db');
const { ROLES, signToken } = require('../src/utils/auth');
const { resetearRateLimitLogin } = require('../src/middleware/rateLimitLogin');
const { sanitizarDetalles } = require('../src/services/auditService');

describe('US-010 & US-011: Rate Limiting en Login y Auditoría Inmutable', () => {
  const tokenAdmin = signToken({
    sub: '00000000-0000-4000-8000-000000000001',
    nombre: 'Administrador Logístico',
    email: 'admin@ecologcity.pe',
    rol: ROLES.ADMIN,
  });
  const tokenUsuario = signToken({
    sub: 'usuario-test-sec',
    nombre: 'Usuario',
    email: 'usuario@ecologcity.pe',
    rol: ROLES.USUARIO,
  });

  beforeEach(() => {
    resetearRateLimitLogin();
  });

  afterAll(async () => {
    resetearRateLimitLogin();
    await pool.end();
  });

  describe('US-010: Rate Limiting contra Fuerza Bruta en /api/v1/auth/login', () => {
    it('debe permitir hasta 5 intentos fallidos (401) y bloquear el 6to con HTTP 429', async () => {
      const ip = '198.51.100.10';
      const payload = { email: 'admin@ecologcity.pe', password: 'ClaveIncorrecta!' };

      for (let intento = 1; intento <= 5; intento++) {
        const res = await request(app)
          .post('/api/v1/auth/login')
          .set('X-Forwarded-For', ip)
          .send(payload);
        expect(res.status).toBe(401);
        expect(res.headers['x-ratelimit-limit']).toBe('5');
        expect(res.headers['x-ratelimit-remaining']).toBe(String(5 - intento));
      }

      // El 6to intento debe devolver 429 incluso si se envía la contraseña correcta
      const resBloqueado = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', ip)
        .send({ email: 'admin@ecologcity.pe', password: 'Admin2026!' });

      expect(resBloqueado.status).toBe(429);
      expect(resBloqueado.body.ok).toBe(false);
      expect(resBloqueado.body.error).toMatch(/espere/i);
      expect(resBloqueado.body.retryAfterSeconds).toBeGreaterThan(0);
      expect(Number(resBloqueado.headers['retry-after'])).toBeGreaterThan(0);
    });

    it('debe aislar el bloqueo por cuenta de correo y dirección IP', async () => {
      const ip1 = '198.51.100.20';
      const ip2 = '198.51.100.21';

      for (let i = 0; i < 5; i++) {
        await request(app)
          .post('/api/v1/auth/login')
          .set('X-Forwarded-For', ip1)
          .send({ email: 'admin@ecologcity.pe', password: 'mal' });
      }

      // Otra cuenta en la misma IP sigue pudiendo autenticarse
      const otraCuenta = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', ip1)
        .send({ email: 'usuario@ecologcity.pe', password: 'Usuario2026!' });
      expect(otraCuenta.status).toBe(200);

      // La misma cuenta desde otra IP sigue pudiendo autenticarse
      const otraIp = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', ip2)
        .send({ email: 'admin@ecologcity.pe', password: 'Admin2026!' });
      expect(otraIp.status).toBe(200);
    });

    it('debe restablecer el contador de intentos fallidos tras un inicio de sesión exitoso', async () => {
      const ip = '198.51.100.30';

      // 4 fallos consecutivos
      for (let i = 0; i < 4; i++) {
        const res = await request(app)
          .post('/api/v1/auth/login')
          .set('X-Forwarded-For', ip)
          .send({ email: 'admin@ecologcity.pe', password: 'mal' });
        expect(res.status).toBe(401);
      }

      // Login exitoso en el 5to intento -> restablece contador a 0
      const okRes = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', ip)
        .send({ email: 'admin@ecologcity.pe', password: 'Admin2026!' });
      expect(okRes.status).toBe(200);
      expect(okRes.headers['x-ratelimit-remaining']).toBe('5');

      // Nuevos 4 fallos no deben disparar 429 porque el contador se restableció
      for (let i = 0; i < 4; i++) {
        const res = await request(app)
          .post('/api/v1/auth/login')
          .set('X-Forwarded-For', ip)
          .send({ email: 'admin@ecologcity.pe', password: 'mal' });
        expect(res.status).toBe(401);
      }
    });

    it('debe resistir ráfagas concurrentes sin degradar el servicio (healthcheck < 500 ms)', async () => {
      const ip = '198.51.100.40';
      const rafaga = Array.from({ length: 20 }, () =>
        request(app)
          .post('/api/v1/auth/login')
          .set('X-Forwarded-For', ip)
          .send({ email: 'admin@ecologcity.pe', password: 'clave-incorrecta' })
      );

      const respuestas = await Promise.all(rafaga);
      const codigos = respuestas.map(r => r.status);

      expect(codigos.every(c => c === 401 || c === 429)).toBe(true);
      expect(codigos.filter(c => c === 429).length).toBeGreaterThanOrEqual(15);

      const t0 = Date.now();
      const health = await request(app).get('/api/v1/health');
      const duracion = Date.now() - t0;
      expect(health.status).toBe(200);
      expect(duracion).toBeLessThan(500);
    });

    it('debe aceptar JWT_SECRET desde 8 caracteres en producción y rechazar menores a 8 sin exponer detalles en login', async () => {
      const envPrev = process.env.NODE_ENV;
      const secretPrev = process.env.JWT_SECRET;
      try {
        process.env.NODE_ENV = 'production';
        delete process.env.JWT_SECRET;
        expect(() => signToken({ sub: '1', rol: ROLES.ADMIN })).not.toThrow();

        process.env.JWT_SECRET = '12345678';
        expect(() => signToken({ sub: '1', rol: ROLES.ADMIN })).not.toThrow();

        process.env.JWT_SECRET = 'corta';
        expect(() => signToken({ sub: '1', rol: ROLES.ADMIN })).toThrow(/8 caracteres/);

        const res = await request(app)
          .post('/api/v1/auth/login')
          .set('X-Forwarded-For', '198.51.100.45')
          .send({ email: 'admin@ecologcity.pe', password: 'Admin2026!' });
        expect(res.status).toBe(500);
        expect(res.body.error).not.toMatch(/JWT_SECRET/i);
      } finally {
        process.env.NODE_ENV = envPrev;
        if (secretPrev !== undefined) process.env.JWT_SECRET = secretPrev;
        else delete process.env.JWT_SECRET;
      }
    });
  });

  describe('US-011: Pista de Auditoría Inmutable (audit_log)', () => {
    it('debe sanitizar contraseñas, hashes y tokens JWT antes de persistir detalles', () => {
      const tokenEjemplo = signToken({ sub: 'x', rol: ROLES.USUARIO });
      const limpio = sanitizarDetalles({
        password: 'MiPasswordSecreto123',
        password_nueva: 'OtraClave456',
        authorization: `Bearer ${tokenEjemplo}`,
        token: tokenEjemplo,
        jwtPlano: tokenEjemplo,
        distrito: 'El Tambo',
      });

      expect(limpio.password).toBe('[REDACTADO]');
      expect(limpio.password_nueva).toBe('[REDACTADO]');
      expect(limpio.authorization).toBe('[REDACTADO]');
      expect(limpio.token).toBe('[REDACTADO]');
      expect(limpio.jwtPlano).toBe('[REDACTADO]');
      expect(limpio.distrito).toBe('El Tambo');
    });

    it('debe registrar eventos de login, pedidos y flota en audit_log sin exponer secretos', async () => {
      const ip = '198.51.100.50';
      const loginOk = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', ip)
        .send({ email: 'admin@ecologcity.pe', password: 'Admin2026!' });
      expect(loginOk.status).toBe(200);

      const pedidoRes = await request(app)
        .post('/api/v1/pedidos')
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .set('X-Forwarded-For', ip)
        .send({
          cliente_nombre: 'Auditoría Test SAC',
          direccion_texto: 'Av. Ferrocarril 500',
          distrito: 'Huancayo Cercado',
          latitud: -12.067,
          longitud: -75.209,
          peso_kg: 15,
          volumen_m3: 0.1,
          ventana_inicio: '09:00',
          ventana_fin: '11:00',
        });
      expect(pedidoRes.status).toBe(201);
      const pedidoId = pedidoRes.body.data.id;

      const cancelRes = await request(app)
        .patch(`/api/v1/pedidos/${pedidoId}/cancelar`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .set('X-Forwarded-For', ip);
      expect(cancelRes.status).toBe(200);

      const auditRes = await pool.query(
        `SELECT evento, recurso, recurso_id, resultado, ip_origen, detalles
         FROM audit_log
         WHERE ip_origen = $1
         ORDER BY created_at DESC
         LIMIT 10`,
        [ip]
      );
      const eventos = auditRes.rows.map(r => r.evento);
      expect(eventos).toEqual(expect.arrayContaining(['LOGIN_EXITOSO', 'PEDIDO_CREADO', 'PEDIDO_CANCELADO']));
      expect(JSON.stringify(auditRes.rows)).not.toContain('Admin2026!');
    });

    it('debe impedir UPDATE y DELETE sobre audit_log (persistencia append-only)', async () => {
      const rowRes = await pool.query('SELECT id FROM audit_log LIMIT 1');
      expect(rowRes.rows.length).toBeGreaterThan(0);
      const id = rowRes.rows[0].id;

      await expect(
        pool.query("UPDATE audit_log SET resultado = 'FALLO' WHERE id = $1", [id])
      ).rejects.toThrow(/inmutables/i);

      await expect(
        pool.query('DELETE FROM audit_log WHERE id = $1', [id])
      ).rejects.toThrow(/inmutables/i);
    });

    it('GET /api/v1/auditoria debe requerir rol ADMIN', async () => {
      const sinToken = await request(app).get('/api/v1/auditoria');
      expect(sinToken.status).toBe(401);

      const comoUsuario = await request(app)
        .get('/api/v1/auditoria')
        .set('Authorization', `Bearer ${tokenUsuario}`);
      expect(comoUsuario.status).toBe(403);

      const comoAdmin = await request(app)
        .get('/api/v1/auditoria?limit=5')
        .set('Authorization', `Bearer ${tokenAdmin}`);
      expect(comoAdmin.status).toBe(200);
      expect(comoAdmin.body.ok).toBe(true);
      expect(Array.isArray(comoAdmin.body.data)).toBe(true);
    });
  });
});
