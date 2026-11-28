const request = require('supertest');
const app = require('../src/app');
const { pool } = require('../src/config/db');
const { ROLES, tienePermiso } = require('../src/utils/auth');
const { resetearRateLimitLogin } = require('../src/middleware/rateLimitLogin');

describe('US-007 (Ampliado): RBAC Granular (4 Roles) y CRUD Completo', () => {
  let tokenAdmin = '';
  let tokenUsuario = '';
  let tokenConductor = '';
  let tokenAuditor = '';

  beforeAll(async () => {
    const iniciar = async (email, password, ip) => {
      const r = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', ip)
        .send({ email, password });
      return r.body.data.token;
    };
    tokenAdmin = await iniciar('admin@ecologcity.pe', 'Admin2026!', '198.51.100.71');
    tokenUsuario = await iniciar('usuario@ecologcity.pe', 'Usuario2026!', '198.51.100.72');
    tokenConductor = await iniciar('conductor@ecologcity.pe', 'Conductor2026!', '198.51.100.73');
    tokenAuditor = await iniciar('auditor@ecologcity.pe', 'Auditor2026!', '198.51.100.74');
  });

  afterAll(async () => {
    resetearRateLimitLogin();
    await pool.end();
  });

  describe('Matriz de permisos y autenticación de 4 roles', () => {
    it('debe validar la matriz RBAC para ADMIN, USUARIO, CONDUCTOR y AUDITOR', () => {
      expect(tienePermiso(ROLES.ADMIN, 'pedidos', 'eliminar')).toBe(true);
      expect(tienePermiso(ROLES.USUARIO, 'pedidos', 'crear')).toBe(true);
      expect(tienePermiso(ROLES.USUARIO, 'pedidos', 'eliminar')).toBe(false);
      expect(tienePermiso(ROLES.CONDUCTOR, 'pedidos', 'editar')).toBe(true);
      expect(tienePermiso(ROLES.CONDUCTOR, 'pedidos', 'crear')).toBe(false);
      expect(tienePermiso(ROLES.AUDITOR, 'auditoria', 'leer')).toBe(true);
      expect(tienePermiso(ROLES.AUDITOR, 'pedidos', 'crear')).toBe(false);
    });

    it('debe autenticar a CONDUCTOR y AUDITOR con sus permisos correspondientes', async () => {
      const resCond = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', '198.51.100.81')
        .send({ email: 'conductor@ecologcity.pe', password: 'Conductor2026!' });
      expect(resCond.status).toBe(200);
      expect(resCond.body.data.usuario.rol).toBe(ROLES.CONDUCTOR);
      expect(resCond.body.data.usuario.permisos.rutas).toEqual(['leer']);

      const resAud = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', '198.51.100.82')
        .send({ email: 'auditor@ecologcity.pe', password: 'Auditor2026!' });
      expect(resAud.status).toBe(200);
      expect(resAud.body.data.usuario.rol).toBe(ROLES.AUDITOR);
      expect(resAud.body.data.usuario.permisos.auditoria).toEqual(['leer']);
    });

    it('GET /api/v1/auth/permisos debe devolver los permisos efectivos del usuario', async () => {
      const resAdmin = await request(app).get('/api/v1/auth/permisos').set('Authorization', `Bearer ${tokenAdmin}`);
      expect(resAdmin.status).toBe(200);
      expect(resAdmin.body.data.matriz).toBeDefined();

      const resAud = await request(app).get('/api/v1/auth/permisos').set('Authorization', `Bearer ${tokenAuditor}`);
      expect(resAud.status).toBe(200);
      expect(resAud.body.data.matriz).toBeUndefined();
      expect(resAud.body.data.permisos.dashboard).toEqual(['leer']);
    });
  });

  describe('CRUD completo de Pedidos con control por rol', () => {
    let pedidoId = null;

    it('AUDITOR y CONDUCTOR no pueden crear pedidos (403); USUARIO sí puede crear (201)', async () => {
      const datosPedido = {
        cliente_nombre: 'Bodega RBAC Test',
        direccion_texto: 'Av. Ferrocarril 320',
        distrito: 'Huancayo Cercado',
        latitud: -12.067,
        longitud: -75.209,
        peso_kg: 12,
        volumen_m3: 0.15,
        ventana_inicio: '09:00',
        ventana_fin: '12:00',
      };

      const resAud = await request(app).post('/api/v1/pedidos').set('Authorization', `Bearer ${tokenAuditor}`).send(datosPedido);
      expect(resAud.status).toBe(403);

      const resCond = await request(app).post('/api/v1/pedidos').set('Authorization', `Bearer ${tokenConductor}`).send(datosPedido);
      expect(resCond.status).toBe(403);

      const resUsu = await request(app).post('/api/v1/pedidos').set('Authorization', `Bearer ${tokenUsuario}`).send(datosPedido);
      expect(resUsu.status).toBe(201);
      pedidoId = resUsu.body.data.id;
    });

    it('USUARIO puede editar su pedido, CONDUCTOR solo estado de entrega y ADMIN puede eliminar físicamente', async () => {
      // USUARIO edita peso y cliente de su propio pedido
      const editUsu = await request(app)
        .patch(`/api/v1/pedidos/${pedidoId}`)
        .set('Authorization', `Bearer ${tokenUsuario}`)
        .send({ cliente_nombre: 'Bodega RBAC Editada', peso_kg: 18 });
      expect(editUsu.status).toBe(200);
      expect(editUsu.body.data.cliente_nombre).toBe('Bodega RBAC Editada');

      // CONDUCTOR intenta cambiar el peso -> 403
      const editCondBloqueado = await request(app)
        .patch(`/api/v1/pedidos/${pedidoId}`)
        .set('Authorization', `Bearer ${tokenConductor}`)
        .send({ peso_kg: 99 });
      expect(editCondBloqueado.status).toBe(403);

      // CONDUCTOR actualiza estado a ENTREGADO -> 200
      const editCondOk = await request(app)
        .patch(`/api/v1/pedidos/${pedidoId}`)
        .set('Authorization', `Bearer ${tokenConductor}`)
        .send({ estado: 'ENTREGADO', observaciones: 'Entregado en puerta' });
      expect(editCondOk.status).toBe(200);
      expect(editCondOk.body.data.estado).toBe('ENTREGADO');

      // AUDITOR intenta editar -> 403
      const editAud = await request(app)
        .patch(`/api/v1/pedidos/${pedidoId}`)
        .set('Authorization', `Bearer ${tokenAuditor}`)
        .send({ estado: 'CANCELADO' });
      expect(editAud.status).toBe(403);

      // USUARIO intenta DELETE físico -> 403
      const delUsu = await request(app).delete(`/api/v1/pedidos/${pedidoId}`).set('Authorization', `Bearer ${tokenUsuario}`);
      expect(delUsu.status).toBe(403);

      // ADMIN elimina físicamente -> 200
      const delAdmin = await request(app).delete(`/api/v1/pedidos/${pedidoId}`).set('Authorization', `Bearer ${tokenAdmin}`);
      expect(delAdmin.status).toBe(200);
    });
  });

  describe('CRUD completo de Vehículos, Usuarios, Rutas y Auditoría', () => {
    it('ADMIN ejecuta CRUD completo en /vehiculos y los demás roles quedan en solo lectura', async () => {
      const placa = `RBAC-${Math.floor(100 + Math.random() * 899)}`;
      const crear = await request(app)
        .post('/api/v1/vehiculos')
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({
          placa,
          marca: 'Hyundai',
          modelo: 'H100',
          tipo_vehiculo: 'FURGON_MEDIANO',
          capacidad_peso_kg: 1200,
          capacidad_volumen_m3: 8,
          consumo_gal_km: 0.11,
          tipo_combustible: 'DIESEL',
        });
      expect(crear.status).toBe(201);
      const vehiculoId = crear.body.data.id;

      const editar = await request(app)
        .put(`/api/v1/vehiculos/${vehiculoId}`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({ modelo: 'H100 Turbo', capacidad_peso_kg: 1350 });
      expect(editar.status).toBe(200);
      expect(editar.body.data.modelo).toBe('H100 Turbo');

      const condEditar = await request(app)
        .patch(`/api/v1/vehiculos/${vehiculoId}`)
        .set('Authorization', `Bearer ${tokenConductor}`)
        .send({ modelo: 'X' });
      expect(condEditar.status).toBe(403);

      const eliminar = await request(app)
        .delete(`/api/v1/vehiculos/${vehiculoId}`)
        .set('Authorization', `Bearer ${tokenAdmin}`);
      expect(eliminar.status).toBe(200);
    });

    it('ADMIN ejecuta CRUD completo en /usuarios con los 4 roles y los demás roles reciben 403', async () => {
      const email = `rbac-test-${Date.now()}@ecologcity.pe`;
      const crear = await request(app)
        .post('/api/v1/usuarios')
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({
          nombre_completo: 'Prueba RBAC',
          email,
          password: 'Password2026!',
          rol: ROLES.CONDUCTOR,
        });
      expect(crear.status).toBe(201);
      const userId = crear.body.data.id;

      const editar = await request(app)
        .put(`/api/v1/usuarios/${userId}`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({ nombre_completo: 'Prueba RBAC Auditor', rol: ROLES.AUDITOR });
      expect(editar.status).toBe(200);
      expect(editar.body.data.rol).toBe(ROLES.AUDITOR);

      const audListar = await request(app).get('/api/v1/usuarios').set('Authorization', `Bearer ${tokenAuditor}`);
      expect(audListar.status).toBe(403);

      const eliminar = await request(app).delete(`/api/v1/usuarios/${userId}`).set('Authorization', `Bearer ${tokenAdmin}`);
      expect(eliminar.status).toBe(200);
    });

    it('controla acceso granular a /rutas, /geocodificar y /auditoria según rol', async () => {
      expect((await request(app).get('/api/v1/rutas').set('Authorization', `Bearer ${tokenConductor}`)).status).toBe(200);
      expect((await request(app).post('/api/v1/rutas/optimizar').set('Authorization', `Bearer ${tokenConductor}`)).status).toBe(403);
      expect((await request(app).get('/api/v1/rutas').set('Authorization', `Bearer ${tokenAuditor}`)).status).toBe(200);
      expect((await request(app).post('/api/v1/rutas/optimizar').set('Authorization', `Bearer ${tokenAuditor}`)).status).toBe(403);
      expect((await request(app).get('/api/v1/auditoria').set('Authorization', `Bearer ${tokenAuditor}`)).status).toBe(200);
      expect((await request(app).get('/api/v1/auditoria').set('Authorization', `Bearer ${tokenConductor}`)).status).toBe(403);
      expect((await request(app).get('/api/v1/geocodificar?direccion=Plaza+Constitucion').set('Authorization', `Bearer ${tokenAuditor}`)).status).toBe(403);
    });

    it('permite asignar permisos CRUD personalizados a un usuario normal (USUARIO) y restablecerlos al rol base', async () => {
      const email = `custom-rbac-${Date.now()}@ecologcity.pe`;
      const crear = await request(app)
        .post('/api/v1/usuarios')
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({
          nombre_completo: 'Operador con Permisos Custom',
          email,
          password: 'Password2026!',
          rol: ROLES.USUARIO,
        });
      expect(crear.status).toBe(201);
      const userId = crear.body.data.id;

      // Iniciar sesión como este usuario normal -> inicialmente rutas y auditoria devuelven 403
      const login1 = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Forwarded-For', '198.51.100.85')
        .send({ email, password: 'Password2026!' });
      const tokenCustom = login1.body.data.token;
      expect((await request(app).get('/api/v1/rutas').set('Authorization', `Bearer ${tokenCustom}`)).status).toBe(403);
      expect((await request(app).get('/api/v1/auditoria').set('Authorization', `Bearer ${tokenCustom}`)).status).toBe(403);

      // Admin edita el usuario y le otorga acceso a dashboard, rutas, usuarios y auditoría
      const otorgar = await request(app)
        .patch(`/api/v1/usuarios/${userId}`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({
          permisos_personalizados: {
            dashboard: ['leer'],
            rutas: ['leer', 'crear'],
            usuarios: ['leer'],
            auditoria: ['leer'],
          },
        });
      expect(otorgar.status).toBe(200);
      expect(otorgar.body.data.permisos_efectivos.rutas).toEqual(['leer', 'crear']);

      // Sin siquiera volver a iniciar sesión, requireAuth aplica los permisos personalizados
      expect((await request(app).get('/api/v1/rutas').set('Authorization', `Bearer ${tokenCustom}`)).status).toBe(200);
      expect((await request(app).get('/api/v1/usuarios').set('Authorization', `Bearer ${tokenCustom}`)).status).toBe(200);
      expect((await request(app).get('/api/v1/auditoria').set('Authorization', `Bearer ${tokenCustom}`)).status).toBe(200);

      // Admin restablece a permisos base del rol (null)
      const reset = await request(app)
        .patch(`/api/v1/usuarios/${userId}`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({ permisos_personalizados: null });
      expect(reset.status).toBe(200);
      expect(reset.body.data.permisos_personalizados).toBeNull();
      expect((await request(app).get('/api/v1/rutas').set('Authorization', `Bearer ${tokenCustom}`)).status).toBe(403);

      await request(app).delete(`/api/v1/usuarios/${userId}`).set('Authorization', `Bearer ${tokenAdmin}`);
    });
  });
});
