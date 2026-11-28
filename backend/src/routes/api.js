const express = require('express');
const router = express.Router();
const { requireAuth, requirePermission } = require('../middleware/auth');
const { loginRateLimitMiddleware } = require('../middleware/rateLimitLogin');
const { handleOptimizarRutas } = require('../controllers/rutaController');
const { handleLogin, handleSesionActual, handlePermisos } = require('../controllers/authController');
const { handleListarAuditoria } = require('../controllers/auditoriaController');

const { handleGeocodificar, handleGeocodificarReversa } = require('../controllers/geocodingController');
const {
  handleCrearPedido,
  handleListarPedidos,
  handleObtenerStats,
  handleObtenerPedidoPorId,
  handleActualizarPedido,
  handleCancelarPedido,
  handleEliminarPedido,
} = require('../controllers/pedidoController');
const {
  handleListarVehiculos,
  handleCrearVehiculo,
  handleActualizarVehiculo,
  handleCambiarEstadoVehiculo,
  handleEliminarVehiculo,
} = require('../controllers/vehiculoController');
const {
  handleObtenerPerfil,
  handleActualizarPerfil,
  handleListarUsuarios,
  handleCrearUsuario,
  handleActualizarUsuario,
  handleEliminarUsuario,
} = require('../controllers/usuarioController');

// Health check (público)
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'EcoLogCity API',
    env: process.env.NODE_ENV || 'development',
  });
});

// Autenticación (US-007 / US-010)
router.post('/auth/login', loginRateLimitMiddleware, handleLogin);
router.get('/auth/me', requireAuth, handleSesionActual);
router.get('/auth/permisos', requireAuth, handlePermisos);

// Desde aquí todas las rutas requieren sesión iniciada
router.use(requireAuth);

// Rutas de Geocodificación (US-001)
router.get('/geocodificar', requirePermission('geocodificacion', 'leer'), handleGeocodificar);
router.get('/geocodificar/reversa', requirePermission('geocodificacion', 'leer'), handleGeocodificarReversa);

// Rutas de Gestión de Pedidos (CRUD completo controlado por RBAC)
router.get('/pedidos', requirePermission('pedidos', 'leer'), handleListarPedidos);
router.post('/pedidos', requirePermission('pedidos', 'crear'), handleCrearPedido);
router.get('/pedidos/stats', requirePermission('pedidos', 'leer'), handleObtenerStats);
router.get('/pedidos/:id', requirePermission('pedidos', 'leer'), handleObtenerPedidoPorId);
router.put('/pedidos/:id', requirePermission('pedidos', 'editar'), handleActualizarPedido);
router.patch('/pedidos/:id', requirePermission('pedidos', 'editar'), handleActualizarPedido);
router.patch('/pedidos/:id/cancelar', requirePermission('pedidos', 'editar'), handleCancelarPedido);
router.delete('/pedidos/:id', requirePermission('pedidos', 'eliminar'), handleEliminarPedido);

// Motor de Optimización de Rutas (US-003 / US-015): lectura para ADMIN/CONDUCTOR/AUDITOR, ejecución para ADMIN
router.get('/rutas', requirePermission('rutas', 'leer'), handleOptimizarRutas);
router.post('/rutas/optimizar', requirePermission('rutas', 'crear'), handleOptimizarRutas);

// Perfil propio (US-016): cualquier usuario con sesión
router.get('/perfil', requirePermission('perfil', 'leer'), handleObtenerPerfil);
router.patch('/perfil', requirePermission('perfil', 'editar'), handleActualizarPerfil);

// Gestión de Flota de Vehículos (CRUD completo controlado por RBAC)
router.get('/vehiculos', requirePermission('vehiculos', 'leer'), handleListarVehiculos);
router.post('/vehiculos', requirePermission('vehiculos', 'crear'), handleCrearVehiculo);
router.put('/vehiculos/:id', requirePermission('vehiculos', 'editar'), handleActualizarVehiculo);
router.patch('/vehiculos/:id', requirePermission('vehiculos', 'editar'), handleActualizarVehiculo);
router.patch('/vehiculos/:id/estado', requirePermission('vehiculos', 'editar'), handleCambiarEstadoVehiculo);
router.delete('/vehiculos/:id', requirePermission('vehiculos', 'eliminar'), handleEliminarVehiculo);

// Gestión de Usuarios (CRUD completo: solo ADMIN)
router.get('/usuarios', requirePermission('usuarios', 'leer'), handleListarUsuarios);
router.post('/usuarios', requirePermission('usuarios', 'crear'), handleCrearUsuario);
router.put('/usuarios/:id', requirePermission('usuarios', 'editar'), handleActualizarUsuario);
router.patch('/usuarios/:id', requirePermission('usuarios', 'editar'), handleActualizarUsuario);
router.delete('/usuarios/:id', requirePermission('usuarios', 'eliminar'), handleEliminarUsuario);

// Pista de Auditoría de Seguridad (US-011): lectura para ADMIN y AUDITOR
router.get('/auditoria', requirePermission('auditoria', 'leer'), handleListarAuditoria);

module.exports = router;
