// ==============================================================================
// EcoLogCity - Lógica del Cliente Frontend
// DistriRápido S.A.C. · Huancayo, Junín
// ==============================================================================

// API_BASE, apiFetch y la sesión del usuario vienen de session.js

// Coordenadas base de Huancayo (Cercado y Almacén Central DistriRápido)
const HUANCAYO_CENTER = [-12.0678, -75.2098];
const DEPOT_COORDS = [-12.0620, -75.2210];

let map = null;
let currentMarker = null;
let ordersLayerGroup = null;
let tileLayerOSM = null;
let tileLayerSat = null;
let todosLosPedidos = [];

// Sin sesión no se carga el panel: se redirige al inicio de sesión (US-007)
if (!obtenerSesion()) window.location.replace('login.html');

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', () => {
  const sesion = obtenerSesion();
  if (!sesion) return;
  aplicarPermisosDeRol(sesion.usuario);
  activarVisoresDeContrasena();
  sincronizarSesionActual();

  initMap();
  cargarEstadisticas();
  cargarPedidos();

  // Navegación por módulos (Dashboard, Pedidos y Rutas, Gestión de Flota, Usuarios)
  document.querySelectorAll('[data-modulo]').forEach(item => {
    item.addEventListener('click', () => {
      mostrarModulo(item.dataset.modulo);
      alternarMenu(false);
    });
  });
  document.getElementById('btn-menu').addEventListener('click', () => alternarMenu());
  document.getElementById('menu-fondo').addEventListener('click', () => alternarMenu(false));
  document.getElementById('btn-expandir-menu').addEventListener('click', () => expandirMenu());
  expandirMenu(leerPreferencia('ecologcity_menu_expandido') === '1');
  document.getElementById('btn-chip-perfil').addEventListener('click', () => mostrarModulo('perfil'));
  document.getElementById('form-perfil').addEventListener('submit', guardarPerfil);
  window.addEventListener('hashchange', () => mostrarModulo(location.hash.slice(1)));
  mostrarModulo(location.hash.slice(1));

  // Eventos de botones principales
  document.getElementById('btn-geocodificar').addEventListener('click', geocodificarDireccionActual);
  document.getElementById('form-pedido').addEventListener('submit', guardarNuevoPedido);
  
  document.getElementById('btn-centrar-huancayo').addEventListener('click', () => {
    map.setView(HUANCAYO_CENTER, 14);
  });

  document.getElementById('btn-refrescar').addEventListener('click', () => {
    cargarEstadisticas();
    cargarPedidos();
  });

  // Capas del mapa
  document.getElementById('btn-capa-calles').addEventListener('click', () => {
    if (map.hasLayer(tileLayerSat)) map.removeLayer(tileLayerSat);
    if (!map.hasLayer(tileLayerOSM)) map.addLayer(tileLayerOSM);
    document.getElementById('btn-capa-calles').className = 'text-xs bg-slate-900 text-white px-3 py-1.5 rounded-full font-medium transition';
    document.getElementById('btn-capa-satelite').className = 'text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-full font-medium transition';
  });

  document.getElementById('btn-capa-satelite').addEventListener('click', () => {
    if (map.hasLayer(tileLayerOSM)) map.removeLayer(tileLayerOSM);
    if (!map.hasLayer(tileLayerSat)) map.addLayer(tileLayerSat);
    document.getElementById('btn-capa-satelite').className = 'text-xs bg-slate-900 text-white px-3 py-1.5 rounded-full font-medium transition';
    document.getElementById('btn-capa-calles').className = 'text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-full font-medium transition';
  });

  // Buscador en tiempo real y Filtro por Distrito
  document.getElementById('input-buscar').addEventListener('input', filtrarYRenderizarTabla);
  document.getElementById('filtro-distrito').addEventListener('change', filtrarYRenderizarTabla);

  // Registro de vehículos y usuarios (según permisos RBAC)
  document.getElementById('form-vehiculo').addEventListener('submit', registrarVehiculo);
  document.getElementById('form-usuario').addEventListener('submit', registrarUsuario);

  // Modales de edición CRUD y auditoría
  document.getElementById('form-editar-pedido').addEventListener('submit', guardarEdicionPedido);
  document.getElementById('btn-cerrar-modal-pedido').addEventListener('click', () => cerrarModal('modal-editar-pedido'));
  document.getElementById('btn-cancelar-modal-pedido').addEventListener('click', () => cerrarModal('modal-editar-pedido'));

  document.getElementById('form-editar-vehiculo').addEventListener('submit', guardarEdicionVehiculo);
  document.getElementById('btn-cerrar-modal-vehiculo').addEventListener('click', () => cerrarModal('modal-editar-vehiculo'));
  document.getElementById('btn-cancelar-modal-vehiculo').addEventListener('click', () => cerrarModal('modal-editar-vehiculo'));

  document.getElementById('form-editar-usuario').addEventListener('submit', guardarEdicionUsuario);
  document.getElementById('btn-cerrar-modal-usuario').addEventListener('click', () => cerrarModal('modal-editar-usuario'));
  document.getElementById('btn-cancelar-modal-usuario').addEventListener('click', () => cerrarModal('modal-editar-usuario'));
  document.getElementById('btn-reset-permisos-rol').addEventListener('click', () => {
    const rol = document.getElementById('eu-rol').value;
    pintarCheckboxesPermisosUsuario(PERMISOS_POR_ROL[rol] || {}, rol);
  });
  document.getElementById('eu-rol').addEventListener('change', (e) => {
    const rol = e.target.value;
    if (!permisosPersonalizadosModificados()) {
      pintarCheckboxesPermisosUsuario(PERMISOS_POR_ROL[rol] || {}, rol);
    } else {
      actualizarIndicadorPermisosUsuario(rol);
    }
  });

  document.getElementById('btn-refrescar-auditoria').addEventListener('click', cargarAuditoria);
  document.getElementById('filtro-audit-resultado').addEventListener('change', cargarAuditoria);

  document.getElementById('btn-cerrar-sesion').addEventListener('click', cerrarSesion);

  // Exportar a CSV
  document.getElementById('btn-exportar-csv').addEventListener('click', exportarPedidosCSV);
});

const MODULOS = ['dashboard', 'pedidos', 'rutas', 'flota', 'usuarios', 'auditoria', 'perfil'];
const MODULO_PERMISO = {
  dashboard: ['dashboard', 'leer'],
  pedidos: ['pedidos', 'leer'],
  rutas: ['rutas', 'leer'],
  flota: ['vehiculos', 'leer'],
  usuarios: ['usuarios', 'leer'],
  auditoria: ['auditoria', 'leer'],
  perfil: ['perfil', 'leer'],
};
const TITULOS_MODULO = {
  dashboard: 'Dashboard',
  pedidos: 'Pedidos',
  rutas: 'Directorio de rutas',
  flota: 'Gestión de flota',
  usuarios: 'Usuarios',
  auditoria: 'Auditoría',
  perfil: 'Mi perfil',
};

async function sincronizarSesionActual() {
  try {
    const res = await apiFetch(`${API_BASE}/auth/me`);
    const json = await res.json();
    if (!json.ok || !json.data) return;
    const sesion = obtenerSesion();
    if (!sesion) return;
    const actualizado = {
      ...sesion,
      usuario: {
        ...sesion.usuario,
        rol: json.data.rol,
        permisos: json.data.permisos,
        permisos_personalizados: json.data.permisos_personalizados || null,
      },
    };
    guardarSesion(actualizado);
    aplicarPermisosDeRol(actualizado.usuario);
    mostrarModulo(location.hash.slice(1));
  } catch {
    // Si falla red o token ya redirigió apiFetch, no hacer nada extra
  }
}

function cerrarModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function puedeVerModulo(nombre) {
  const reqPermiso = MODULO_PERMISO[nombre];
  if (!reqPermiso) return false;
  return tienePermiso(reqPermiso[0], reqPermiso[1]);
}

/**
 * Muestra un módulo y oculta los demás. Un módulo desconocido o sin permiso abre
 * el módulo inicial permitido para el rol.
 */
function mostrarModulo(nombre) {
  if (!MODULOS.includes(nombre) || !puedeVerModulo(nombre)) {
    nombre = tienePermiso('dashboard', 'leer') ? 'dashboard' : 'pedidos';
  }
  if (location.hash.slice(1) !== nombre) history.replaceState(null, '', `#${nombre}`);

  document.getElementById('titulo-modulo').textContent = TITULOS_MODULO[nombre];
  document.title = `${TITULOS_MODULO[nombre]} | EcoLogCity`;

  document.querySelectorAll('[data-modulo-panel]').forEach(panel => {
    panel.classList.toggle('hidden', panel.id !== `modulo-${nombre}`);
  });
  document.querySelectorAll('[data-modulo]').forEach(item => {
    if (item.dataset.modulo === nombre) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });

  // Leaflet calcula mal su tamaño si el mapa se creó estando oculto
  if (nombre === 'pedidos' && map) setTimeout(() => map.invalidateSize(), 0);
  if (nombre === 'flota') cargarFlota();
  if (nombre === 'usuarios') cargarUsuarios();
  if (nombre === 'rutas') cargarRutas();
  if (nombre === 'auditoria') cargarAuditoria();
  if (nombre === 'perfil') cargarPerfil();
}

function leerPreferencia(clave) {
  try { return localStorage.getItem(clave); } catch { return null; }
}
function guardarPreferencia(clave, valor) {
  try { localStorage.setItem(clave, valor); } catch { /* sin almacenamiento: solo dura esta visita */ }
}

/**
 * Despliega o contrae el menú lateral en escritorio (solo íconos o íconos con nombres).
 * La preferencia se recuerda en este navegador.
 */
function expandirMenu(expandir) {
  const menu = document.getElementById('menu-lateral');
  const expandido = expandir ?? !menu.classList.contains('rail-expandido');
  menu.classList.toggle('rail-expandido', expandido);
  const btn = document.getElementById('btn-expandir-menu');
  btn.setAttribute('aria-expanded', String(expandido));
  btn.setAttribute('aria-label', expandido ? 'Contraer menú' : 'Expandir menú');
  btn.querySelector('.etiqueta-rail').textContent = expandido ? 'Contraer menú' : 'Expandir menú';
  guardarPreferencia('ecologcity_menu_expandido', expandido ? '1' : '0');
  // Los mapas deben recalcular su tamaño cuando cambia el ancho del contenido
  setTimeout(() => {
    if (map) map.invalidateSize();
    if (mapaRutas) mapaRutas.invalidateSize();
  }, 220);
}

/**
 * Abre o cierra el menú lateral en pantallas pequeñas (en escritorio siempre está visible)
 */
function alternarMenu(abrir) {
  const menu = document.getElementById('menu-lateral');
  const abierto = abrir ?? menu.classList.contains('-translate-x-full');
  menu.classList.toggle('-translate-x-full', !abierto);
  document.getElementById('menu-fondo').classList.toggle('hidden', !abierto);
  document.getElementById('btn-menu').setAttribute('aria-expanded', String(abierto));
}

// Íconos de línea (mismo trazo que el menú lateral)
const ICONOS = {
  almacen: 'M3 21V9l9-6 9 6v12M9 21v-6h6v6',
  pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  mapa: 'M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4zM9 4v13M15 6.5v13',
  cerrar: 'M6 6l12 12M18 6L6 18',
  camion: 'M3 6.5h11v9H3zM14 9.5h3.5l3 3v3H14M7.5 18.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 18.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z',
};
const svgIcono = (nombre, tam = 14, color = 'currentColor') =>
  `<svg width="${tam}" height="${tam}" fill="none" stroke="${color}" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="${ICONOS[nombre]}"/></svg>`;

/** Marcador circular con ícono, en los colores de la marca */
function marcadorCircular(icono, fondo, tam = 34) {
  return L.divIcon({
    className: '',
    html: `<div style="background:${fondo};width:${tam}px;height:${tam}px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid #fff;box-shadow:0 4px 12px rgba(36,46,66,.25)">${svgIcono(icono, Math.round(tam * 0.45), '#fff')}</div>`,
    iconSize: [tam, tam],
    iconAnchor: [tam / 2, tam / 2],
    popupAnchor: [0, -tam / 2],
  });
}

const OPCIONES_POPUP = { className: 'popup-navy', closeButton: false };

const escaparHtml = (texto) => String(texto ?? '').replace(/[&<>"']/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

/**
 * Muestra el usuario en sesión y ajusta la interfaz según su rol:
 * el ADMIN ve el directorio general, el motor de rutas y la gestión de flota;
 * el USUARIO ve solo sus pedidos y la flota en modo lectura.
 */
function aplicarPermisosDeRol(usuario) {
  const admin = usuario.rol === 'ADMIN';
  const veGeneral = usuario.rol !== 'USUARIO' || tienePermiso('dashboard', 'leer') || tienePermiso('pedidos', 'eliminar');
  document.getElementById('sesion-nombre').textContent = usuario.nombre;

  const rolBadge = document.getElementById('sesion-rol');
  rolBadge.textContent = ETIQUETAS_ROL[usuario.rol] || usuario.rol;
  rolBadge.classList.remove('pastilla-navy', 'pastilla-celeste', 'pastilla-naranja', 'pastilla-suave');
  if (admin) rolBadge.classList.add('pastilla-navy');
  else if (usuario.rol === 'CONDUCTOR') rolBadge.classList.add('pastilla-naranja');
  else if (usuario.rol === 'AUDITOR') rolBadge.classList.add('pastilla-suave');
  else rolBadge.classList.add('pastilla-celeste');

  document.querySelectorAll('[data-solo-admin]').forEach(el => el.classList.toggle('hidden', !admin));
  document.querySelectorAll('[data-permiso]').forEach(el => {
    const [recurso, accion] = el.dataset.permiso.split(':');
    el.classList.toggle('hidden', !tienePermiso(recurso, accion));
  });

  const thRegistrado = document.getElementById('th-registrado-por');
  if (thRegistrado) thRegistrado.classList.toggle('hidden', !veGeneral);

  const panelMapa = document.getElementById('panel-mapa-pedidos');
  if (panelMapa) {
    const puedeCrearPedidos = tienePermiso('pedidos', 'crear');
    panelMapa.classList.toggle('lg:col-span-7', puedeCrearPedidos);
    panelMapa.classList.toggle('lg:col-span-12', !puedeCrearPedidos);
  }

  if (veGeneral) {
    document.getElementById('titulo-directorio').textContent = 'Directorio general de pedidos';
    document.getElementById('subtitulo-directorio').textContent = admin
      ? 'Pedidos registrados por todos los usuarios, listos para el motor de optimización'
      : 'Vista operativa de pedidos del sistema según los permisos asignados a su cuenta';
  }
}

/**
 * Inicializa el mapa Leaflet centrado en Huancayo con capas y almacén
 */
function initMap() {
  map = L.map('map').setView(HUANCAYO_CENTER, 14);

  // Capa base OpenStreetMap, atenuada por CSS (.tiles-claros) para el estilo claro de la marca
  tileLayerOSM = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    className: 'tiles-claros',
    attribution: '© OpenStreetMap contributors | EcoLogCity'
  }).addTo(map);

  // Capa Satélite (Esri World Imagery)
  tileLayerSat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 18,
    attribution: 'Tiles © Esri | EcoLogCity'
  });

  ordersLayerGroup = L.layerGroup().addTo(map);

  // Polígonos de Cobertura de Distritos Clave en Huancayo
  dibujarZonasDeCobertura();

  // Marcador Almacén Central DistriRápido S.A.C.
  L.marker(DEPOT_COORDS, { icon: marcadorCircular('almacen', MARCA.navy, 36) })
    .addTo(map)
    .bindPopup(`
      <div style="font-size: 12px; line-height: 1.45;">
        <div style="font-weight: 500; font-size: 13px;">Almacén Central DistriRápido S.A.C.</div>
        <div style="opacity: .75;">Punto de salida y retorno de la flota · Huancayo Cercado</div>
      </div>
    `, OPCIONES_POPUP);

  // Marcador Draggable para nuevo pedido
  const pinIcon = L.divIcon({
    className: 'custom-pulse-pin',
    html: `<div style="background:${MARCA.naranja};width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid #fff;box-shadow:0 4px 12px rgba(223,73,39,.4)">${svgIcono('pin', 15, '#fff')}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });

  currentMarker = L.marker(HUANCAYO_CENTER, {
    draggable: true,
    icon: pinIcon
  }).addTo(map);

  currentMarker.bindPopup(`
    <div style="font-size: 12px; line-height: 1.45; min-width: 200px;">
      <div style="font-weight: 500;">Punto del nuevo pedido</div>
      <div style="opacity: .75;">Arrastre el marcador para ajustar la dirección.</div>
    </div>
  `, OPCIONES_POPUP).openPopup();

  // Actualizar inputs al arrastrar el marcador
  currentMarker.on('dragend', function (e) {
    const pos = e.target.getLatLng();
    actualizarCamposCoordenadas(pos.lat, pos.lng);
  });

  // Al hacer clic en el mapa, reubicar el marcador
  map.on('click', function (e) {
    currentMarker.setLatLng(e.latlng);
    actualizarCamposCoordenadas(e.latlng.lat, e.latlng.lng);
  });

  // Coordenadas iniciales
  actualizarCamposCoordenadas(HUANCAYO_CENTER[0], HUANCAYO_CENTER[1]);
}

/**
 * Dibuja zonas sutiles de cobertura en Huancayo
 */
function dibujarZonasDeCobertura() {
  const zonas = [
    { name: 'Huancayo Cercado', color: MARCA.naranja, bounds: [[-12.0800, -75.2200], [-12.0550, -75.1950]] },
    { name: 'El Tambo', color: MARCA.celeste, bounds: [[-12.0600, -75.2400], [-12.0300, -75.2100]] },
    { name: 'Chilca', color: MARCA.navy, bounds: [[-12.1000, -75.2250], [-12.0750, -75.1900]] }
  ];

  zonas.forEach(z => {
    L.rectangle(z.bounds, {
      color: z.color,
      weight: 1,
      opacity: 0.35,
      dashArray: '3, 5',
      fillOpacity: 0.03
    }).addTo(map).bindTooltip(z.name, { permanent: false, direction: 'center' });
  });
}

function actualizarCamposCoordenadas(lat, lng) {
  document.getElementById('latitud').value = lat.toFixed(6);
  document.getElementById('longitud').value = lng.toFixed(6);
}

/**
 * Consulta el endpoint de geocodificación (US-001)
 */
async function geocodificarDireccionActual() {
  const direccion = document.getElementById('direccion_texto').value.trim();
  const distrito = document.getElementById('distrito').value;
  const alertEl = document.getElementById('geocod-alert');
  const sugsEl = document.getElementById('geocod-sugerencias');
  const spinner = document.getElementById('spinner-geo');

  if (!direccion) {
    mostrarAlerta('Por favor ingrese una dirección antes de ubicar.', 'warning');
    return;
  }

  spinner.classList.remove('hidden');
  mostrarAlerta('Consultando OpenStreetMap en Huancayo...', 'info');
  sugsEl.classList.add('hidden');
  sugsEl.innerHTML = '';

  try {
    const res = await apiFetch(`${API_BASE}/geocodificar?direccion=${encodeURIComponent(direccion)}&distrito=${encodeURIComponent(distrito)}`);
    const json = await res.json();

    if (!json.ok) {
      mostrarAlerta(`${json.error || 'No se pudo geocodificar la dirección.'}`, 'error');
      return;
    }

    const data = json.data;
    const lat = data.latitud;
    const lon = data.longitud;

    // Actualizar mapa y campos
    currentMarker.setLatLng([lat, lon]);
    map.setView([lat, lon], 16);
    actualizarCamposCoordenadas(lat, lon);

    if (data.requiere_seleccion_manual && data.sugerencias && data.sugerencias.length > 0) {
      mostrarAlerta(`${data.mensaje || 'Múltiples coincidencias. Selecciona una opción o arrastra el marcador.'}`, 'warning');
      sugsEl.classList.remove('hidden');
      sugsEl.innerHTML = '<p class="text-[11px] font-medium text-slate-700 mb-1">Coincidencias encontradas:</p>';
      
      data.sugerencias.forEach((sug, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full text-left p-2 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-900 rounded-lg text-xs text-slate-700 transition border border-slate-200 block truncate font-medium';
        btn.textContent = `${i + 1}. ${sug.display_name}`;
        btn.onclick = () => {
          currentMarker.setLatLng([sug.lat, sug.lon]);
          map.setView([sug.lat, sug.lon], 16);
          actualizarCamposCoordenadas(sug.lat, sug.lon);
          mostrarAlerta(`Ubicación fijada: ${sug.display_name.slice(0, 50)}...`, 'success');
        };
        sugsEl.appendChild(btn);
      });
    } else {
      mostrarAlerta(`Dirección geocodificada con éxito: ${data.direccion_formateada.slice(0, 60)}...`, 'success');
    }

  } catch (err) {
    mostrarAlerta('Error de comunicación con el servicio de mapas.', 'error');
  } finally {
    spinner.classList.add('hidden');
  }
}

function mostrarAlerta(mensaje, tipo = 'info') {
  const alertEl = document.getElementById('geocod-alert');
  alertEl.classList.remove('hidden', 'bg-emerald-50', 'text-emerald-800', 'bg-amber-50', 'text-amber-800', 'bg-red-50', 'text-red-800', 'bg-blue-50', 'text-blue-800');

  if (tipo === 'success') {
    alertEl.className = 'p-3 rounded-xl text-xs bg-sky-50 text-sky-800 font-medium';
  } else if (tipo === 'warning') {
    alertEl.className = 'p-3 rounded-xl text-xs bg-amber-50 text-amber-800 font-medium';
  } else if (tipo === 'error') {
    alertEl.className = 'p-3 rounded-xl text-xs bg-red-50 text-red-800 font-medium';
  } else {
    alertEl.className = 'p-3 rounded-xl text-xs bg-slate-100 text-slate-700 font-medium';
  }

  alertEl.innerHTML = mensaje;
}

/**
 * Guarda un nuevo pedido en PostgreSQL
 */
async function guardarNuevoPedido(e) {
  e.preventDefault();

  const ventanaInicio = document.getElementById('ventana_inicio').value;
  const ventanaFin = document.getElementById('ventana_fin').value;

  if (ventanaFin <= ventanaInicio) {
    alert('La hora de fin debe ser posterior a la hora de inicio.');
    return;
  }

  const payload = {
    cliente_nombre: document.getElementById('cliente_nombre').value.trim(),
    cliente_telefono: document.getElementById('cliente_telefono').value.trim() || undefined,
    distrito: document.getElementById('distrito').value,
    direccion_texto: document.getElementById('direccion_texto').value.trim(),
    referencia: document.getElementById('referencia').value.trim() || undefined,
    latitud: parseFloat(document.getElementById('latitud').value),
    longitud: parseFloat(document.getElementById('longitud').value),
    ventana_inicio: ventanaInicio,
    ventana_fin: ventanaFin,
    peso_kg: parseFloat(document.getElementById('peso_kg').value),
    volumen_m3: parseFloat(document.getElementById('volumen_m3').value),
    prioridad: parseInt(document.getElementById('prioridad').value, 10),
  };

  const btnSubmit = document.getElementById('btn-submit');
  btnSubmit.disabled = true;
  btnSubmit.innerHTML = '<span>⏳ Guardando pedido...</span>';

  try {
    const res = await apiFetch(`${API_BASE}/pedidos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const json = await res.json();

    if (!json.ok) {
      alert(`Error al registrar pedido: ${json.error}`);
      return;
    }

    const estadoTexto = json.data.estado === 'PLANIFICADO' ? 'ya fue asignado automáticamente a una ruta' : 'quedó registrado y se asignará cuando haya capacidad en la flota';
    alert(`¡Pedido registrado!\nCódigo: ${json.data.codigo_seguimiento}\nEl pedido ${estadoTexto}.`);
    
    // Limpiar formulario y resetear
    document.getElementById('form-pedido').reset();
    document.getElementById('ventana_inicio').value = '08:30';
    document.getElementById('ventana_fin').value = '11:30';
    document.getElementById('peso_kg').value = '25.0';
    document.getElementById('volumen_m3').value = '0.20';
    document.getElementById('geocod-alert').classList.add('hidden');
    document.getElementById('geocod-sugerencias').classList.add('hidden');
    actualizarCamposCoordenadas(HUANCAYO_CENTER[0], HUANCAYO_CENTER[1]);

    cargarEstadisticas();
    cargarPedidos();

  } catch (err) {
    alert('Error al conectar con la API de EcoLogCity');
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.innerHTML = '<span>Guardar pedido</span>';
  }
}

/**
 * Carga estadísticas y métricas ecológicas (Green VRP)
 */
async function cargarEstadisticas() {
  try {
    const [resStats, resFlota] = await Promise.all([
      apiFetch(`${API_BASE}/pedidos/stats`),
      apiFetch(`${API_BASE}/vehiculos`),
    ]);
    const json = await resStats.json();
    const flota = (await resFlota.json()).data || [];

    if (json.ok && json.data) {
      const d = json.data;
      const total = parseInt(d.total_pedidos || 0, 10);
      const pesoTotal = parseFloat(d.peso_total_kg || 0);

      document.getElementById('kpi-total').textContent = total;
      document.getElementById('kpi-pendientes').textContent = `${d.pendientes_planificar || 0} pendientes`;
      document.getElementById('kpi-peso').textContent = `${pesoTotal.toFixed(1)} kg`;

      // Ocupación sobre la capacidad total de la flota activa (US-008)
      const capacidadFlota = flota.reduce((acc, v) => acc + parseFloat(v.capacidad_peso_kg), 0);
      const porcentaje = capacidadFlota > 0 ? Math.min(100, Math.round((pesoTotal / capacidadFlota) * 100)) : 0;
      document.getElementById('kpi-capacidad-flota').textContent =
        `Flota activa: ${flota.length} ${flota.length === 1 ? 'vehículo' : 'vehículos'} (${capacidadFlota.toLocaleString('es-PE')} kg)`;
      document.getElementById('kpi-porcentaje-carga').textContent = `${porcentaje}%`;
      document.getElementById('kpi-progress-bar').style.width = `${porcentaje}%`;

      // Estimación Green VRP preliminar (basada en coeficientes de la consigna)
      // Huancayo: ~4.5 km por parada promedio en reparto urbano
      const consumoGalKm = flota.length > 0
        ? flota.reduce((acc, v) => acc + parseFloat(v.consumo_gal_km), 0) / flota.length
        : 0.12; // consumo promedio de la flota activa
      const distanciaEstKm = total > 0 ? Math.max(12, total * 4.5) : 0;
      const co2Kg = (distanciaEstKm * 2.68 * consumoGalKm).toFixed(1); // factor diésel
      const arboles = co2Kg > 0 ? Math.ceil(parseFloat(co2Kg) / 22) : 0; // 1 árbol absorbe ~22 kg CO2/año
      const costoDiésel = ((distanciaEstKm * consumoGalKm) * 17.50).toFixed(2); // S/ 17.50/galón
      const ahorroSoles = (costoDiésel * 0.15).toFixed(2); // 15% meta

      document.getElementById('kpi-co2-base').textContent = `${co2Kg} kg`;
      document.getElementById('kpi-arboles').textContent = arboles;
      document.getElementById('kpi-costo-combustible').textContent = `S/ ${costoDiésel}`;
      document.getElementById('kpi-ahorro-soles').textContent = `~S/ ${ahorroSoles} (15%)`;
    }
    renderizarResumenFlota(flota);
  } catch (e) {
    console.error('Error cargando KPIs:', e);
  }
}

/**
 * Resumen de la flota activa para el Dashboard
 */
function renderizarResumenFlota(flota) {
  const suma = (campo) => flota.reduce((acc, v) => acc + parseFloat(v[campo]), 0);
  const gnv = flota.filter(v => v.tipo_combustible === 'GNV').length;
  const filas = [
    ['Vehículos activos', flota.length],
    ['Capacidad total', `${suma('capacidad_peso_kg').toLocaleString('es-PE')} kg`],
    ['Volumen total', `${suma('capacidad_volumen_m3').toFixed(1)} m³`],
    ['Diésel / GNV', `${flota.length - gnv} / ${gnv}`],
  ];
  document.getElementById('resumen-flota').innerHTML = filas.map(([etiqueta, valor]) => `
    <div class="flex justify-between border-b border-slate-100 pb-2 last:border-0">
      <dt class="text-slate-500">${etiqueta}</dt>
      <dd class="font-medium text-slate-900">${valor}</dd>
    </div>`).join('');
}

/**
 * Barras horizontales de conteo (pedidos por estado y por distrito) para el Dashboard
 */
function renderizarBarras(contenedorId, conteos, colorBarra) {
  const contenedor = document.getElementById(contenedorId);
  const entradas = Object.entries(conteos).sort((a, b) => b[1] - a[1]);
  if (entradas.length === 0) {
    contenedor.innerHTML = '<p class="text-slate-400">Sin pedidos registrados.</p>';
    return;
  }
  const maximo = entradas[0][1];
  contenedor.innerHTML = entradas.map(([etiqueta, cantidad]) => `
    <div>
      <div class="flex justify-between mb-1">
        <span class="text-slate-600">${escaparHtml(etiqueta.replace('_', ' '))}</span>
        <span class="font-medium text-slate-900">${cantidad}</span>
      </div>
      <div class="w-full bg-slate-100 rounded-full h-1.5">
        <div class="${colorBarra} h-1.5 rounded-full" style="width: ${Math.round((cantidad / maximo) * 100)}%"></div>
      </div>
    </div>`).join('');
}

function renderizarResumenPedidos(pedidos) {
  const contar = (clave, lista) => lista.reduce((acc, p) => ({ ...acc, [p[clave]]: (acc[p[clave]] || 0) + 1 }), {});
  const porEstado = Object.fromEntries(Object.entries(contar('estado', pedidos)).map(([e, n]) => [ETIQUETAS_ESTADO[e] || e, n]));
  renderizarBarras('resumen-estados', porEstado, 'bg-slate-900');
  renderizarBarras('resumen-distritos', contar('distrito', pedidos.filter(p => p.estado !== 'CANCELADO')), 'bg-sky-500');
}

/**
 * Carga pedidos de PostgreSQL y los pinta en el mapa y la tabla
 */
async function cargarPedidos() {
  const tbody = document.getElementById('pedidos-tbody');
  tbody.innerHTML = `<tr><td colspan="${columnasTabla()}" class="text-center py-8 text-slate-400">Actualizando paradas...</td></tr>`;

  try {
    const res = await apiFetch(`${API_BASE}/pedidos`);
    const json = await res.json();

    if (!json.ok) {
      tbody.innerHTML = `<tr><td colspan="${columnasTabla()}" class="text-center py-8 text-red-500 font-medium">Error al cargar pedidos</td></tr>`;
      return;
    }

    todosLosPedidos = json.data || [];
    renderizarMarcadoresEnMapa(todosLosPedidos);
    filtrarYRenderizarTabla();
    renderizarResumenPedidos(todosLosPedidos);

  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="${columnasTabla()}" class="text-center py-8 text-red-500">Error de comunicación con el backend</td></tr>`;
  }
}

/**
 * Pinta los marcadores de pedidos en el mapa Leaflet con colores según prioridad
 */
function renderizarMarcadoresEnMapa(pedidos) {
  ordersLayerGroup.clearLayers();

  pedidos.forEach(p => {
    if (p.estado === 'CANCELADO') return;

    const pinColor = colorPrioridad(p.prioridad);
    const orderIcon = L.divIcon({
      className: '',
      html: `<div style="background:${pinColor};color:#fff;border-radius:50%;width:26px;height:26px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:500;border:2.5px solid #fff;box-shadow:0 3px 8px rgba(36,46,66,.3)">${p.prioridad}</div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      popupAnchor: [0, -13]
    });

    const m = L.marker([p.latitud, p.longitud], { icon: orderIcon }).addTo(ordersLayerGroup);
    m.bindPopup(`
      <div style="font-size: 12px; line-height: 1.45; min-width: 180px;">
        <div style="font-weight: 500; font-size: 13px;">${escaparHtml(p.direccion_texto)}, ${escaparHtml(p.distrito)}</div>
        <div style="opacity: .75;">${escaparHtml(p.cliente_nombre)} · Pedido ${escaparHtml(p.codigo_seguimiento)}</div>
        <div style="opacity: .75;">${p.ventana_inicio.slice(0, 5)} – ${p.ventana_fin.slice(0, 5)} · ${parseFloat(p.peso_kg).toFixed(1)} kg</div>
      </div>
    `, OPCIONES_POPUP);
    m.on('click', () => mostrarTarjetaPedido(p));
  });
}

/** Color del marcador según prioridad: navy normal, celeste media, naranja alta, rojo crítica */
function colorPrioridad(prioridad) {
  if (prioridad >= 5) return MARCA.peligro;
  if (prioridad >= 4) return MARCA.naranja;
  if (prioridad === 3) return MARCA.celeste;
  return MARCA.navy;
}

// El directorio general (ADMIN, CONDUCTOR, AUDITOR o USUARIO con permisos elevados) incluye "Registrado por"
const veDirectorioGeneral = () => {
  const sesion = obtenerSesion();
  return !!sesion && (sesion.usuario.rol !== 'USUARIO' || tienePermiso('dashboard', 'leer') || tienePermiso('pedidos', 'eliminar'));
};
const columnasTabla = () => (veDirectorioGeneral() ? 10 : 9);

// Pastillas de estado: celeste en proceso, navy entregado (como "In Transit" / "Delivered")
const ESTILOS_ESTADO = {
  REGISTRADO: 'pastilla-suave',
  PLANIFICADO: 'pastilla-celeste',
  EN_RUTA: 'pastilla-celeste',
  ENTREGADO: 'pastilla-navy',
  CANCELADO: 'pastilla-gris',
};
const ETIQUETAS_ESTADO = {
  REGISTRADO: 'Registrado',
  PLANIFICADO: 'Planificado',
  EN_RUTA: 'En ruta',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
};
const pastillaEstado = (estado) =>
  `<span class="pastilla ${ESTILOS_ESTADO[estado] || 'pastilla-suave'}">${ETIQUETAS_ESTADO[estado] || estado}</span>`;

/**
 * Filtra los pedidos en vivo por texto y distrito y los pinta en la tabla
 */
function filtrarYRenderizarTabla() {
  const query = document.getElementById('input-buscar').value.toLowerCase().trim();
  const distritoFiltro = document.getElementById('filtro-distrito').value;
  const tbody = document.getElementById('pedidos-tbody');

  const filtrados = todosLosPedidos.filter(p => {
    const matchDistrito = distritoFiltro === 'TODOS' || p.distrito === distritoFiltro;
    const matchQuery = !query || 
      p.cliente_nombre.toLowerCase().includes(query) ||
      p.direccion_texto.toLowerCase().includes(query) ||
      p.codigo_seguimiento.toLowerCase().includes(query);
    return matchDistrito && matchQuery;
  });

  document.getElementById('badge-contador-pedidos').textContent = filtrados.length;

  if (filtrados.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${columnasTabla()}" class="text-center py-8 text-slate-400">No se encontraron pedidos con esos filtros.</td></tr>`;
    return;
  }

  tbody.innerHTML = '';

  filtrados.forEach(p => {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50/80 transition-colors border-b border-slate-100';

    // Badge de estado
    const estadoBadge = pastillaEstado(p.estado);

    // Prioridad: punto de color + texto
    const nombrePrioridad = { 1: 'Baja', 2: 'Normal', 3: 'Media', 4: 'Alta', 5: 'Crítica' }[p.prioridad] || 'Normal';
    const prioridadBadge = `<span class="inline-flex items-center gap-1.5 text-slate-700"><span class="w-2 h-2 rounded-full" style="background:${colorPrioridad(p.prioridad)}"></span>${nombrePrioridad}</span>`;

    const puedeEditar = tienePermiso('pedidos', 'editar');
    const puedeEliminar = tienePermiso('pedidos', 'eliminar');
    const esConductor = obtenerSesion()?.usuario?.rol === 'CONDUCTOR' && !tienePermiso('pedidos', 'crear') && !puedeEliminar;

    tr.innerHTML = `
      <td class="py-3 px-3.5 font-mono font-medium text-slate-900 text-xs">${p.codigo_seguimiento}</td>
      <td class="py-3 px-3.5">
        <div class="font-medium text-slate-900 text-xs">${escaparHtml(p.cliente_nombre)}</div>
        <div class="text-[11px] text-slate-400">${escaparHtml(p.cliente_telefono || 'Sin teléfono')}</div>
      </td>
      ${veDirectorioGeneral() ? `<td class="py-3 px-3.5 text-slate-700">${escaparHtml(p.registrado_por) || '<span class="text-slate-400 italic">Sin asignar</span>'}</td>` : ''}
      <td class="py-3 px-3.5">
        <div class="text-slate-800 font-medium">${escaparHtml(p.direccion_texto)}</div>
        <div class="text-[11px] text-slate-500">${escaparHtml(p.distrito)}</div>
        ${p.referencia ? `<div class="text-[10px] text-slate-400 italic">Ref: ${escaparHtml(p.referencia)}</div>` : ''}
      </td>
      <td class="py-3 px-3.5 font-mono text-[11px] text-slate-500">
        <div>${parseFloat(p.latitud).toFixed(5)}</div>
        <div>${parseFloat(p.longitud).toFixed(5)}</div>
      </td>
      <td class="py-3 px-3.5 font-mono text-slate-800 font-medium">
        ${p.ventana_inicio.slice(0, 5)} - ${p.ventana_fin.slice(0, 5)}
      </td>
      <td class="py-3 px-3.5 text-slate-700">
        <span class="font-medium">${parseFloat(p.peso_kg).toFixed(1)} kg</span>
        <span class="text-slate-400">·</span>
        <span class="text-slate-500">${parseFloat(p.volumen_m3).toFixed(2)} m³</span>
      </td>
      <td class="py-3 px-3.5">${prioridadBadge}</td>
      <td class="py-3 px-3.5">${estadoBadge}</td>
      <td class="py-3 px-3.5 text-right space-x-1 whitespace-nowrap">
        <button class="boton-icono" title="Ver en el mapa" aria-label="Ver en el mapa" onclick="centrarEnMapa('${p.id}')">
          ${svgIcono('mapa', 15)}
        </button>
        ${puedeEditar ? `
          <button class="px-2 py-1 rounded-md text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            onclick="abrirEditarPedido('${p.id}')">${esConductor ? 'Estado' : 'Editar'}</button>
        ` : ''}
        ${puedeEditar && !esConductor && p.estado !== 'CANCELADO' ? `
          <button class="boton-icono hover:!bg-amber-100 hover:text-amber-700" title="Cancelar pedido" aria-label="Cancelar pedido"
            onclick="cancelarPedido('${p.id}')">
            ${svgIcono('cerrar', 14)}
          </button>
        ` : ''}
        ${puedeEliminar ? `
          <button class="px-2 py-1 rounded-md text-[11px] font-medium bg-red-50 hover:bg-red-100 text-red-700 transition"
            onclick="eliminarPedido('${p.id}')">Eliminar</button>
        ` : ''}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

/**
 * Centra y hace zoom suave sobre el marcador de un pedido en el mapa
 */
window.centrarEnMapa = async function (id) {
  const pedido = todosLosPedidos.find(p => p.id === id);
  if (!pedido) return;
  const lat = parseFloat(pedido.latitud);
  const lon = parseFloat(pedido.longitud);
  document.getElementById('map').scrollIntoView({ behavior: 'smooth', block: 'center' });
  mostrarTarjetaPedido(pedido);

  if (!map.hasLayer(singleRouteLayerGroup)) {
      singleRouteLayerGroup.addTo(map);
  }
  singleRouteLayerGroup.clearLayers();
  
  // Almacén / Local (Casita)
  const almacenLat = -12.066;
  const almacenLon = -75.204;
  
  L.marker([almacenLat, almacenLon], { icon: marcadorCircular('almacen', MARCA.navy, 32) })
    .addTo(singleRouteLayerGroup)
    .bindPopup('<div style="font-weight:500">Local comercial (inicio)</div>', OPCIONES_POPUP);
  L.marker([lat, lon], { icon: marcadorCircular('pin', MARCA.naranja, 36) })
    .addTo(singleRouteLayerGroup)
    .bindPopup(`<div style="font-weight:500">${escaparHtml(pedido.direccion_texto)}, ${escaparHtml(pedido.distrito)}</div><div style="opacity:.75">${escaparHtml(pedido.cliente_nombre)}</div>`, OPCIONES_POPUP)
    .openPopup();
  
  // Trazado por calles desde OSRM. Green IT: pasa por la caché de trazadoRuta, así volver
  // a abrir el mismo pedido no repite la petición externa.
  const trazo = await trazadoRuta([[almacenLat, almacenLon], [lat, lon]]);
  if (trazo.length > 2) {
    L.polyline(trazo, { color: MARCA.naranja, weight: 3, opacity: 0.95, dashArray: '2, 6', lineCap: 'round' })
      .addTo(singleRouteLayerGroup);
    // Ajustar la vista para que se vea toda la ruta
    const bounds = L.latLngBounds([almacenLat, almacenLon], [lat, lon]);
    map.flyToBounds(bounds, { padding: [50, 50], duration: 1.2 });
  } else {
    map.flyTo([lat, lon], 17, { duration: 1.2 });
  }
};

/**
 * Tarjeta flotante sobre el mapa con el detalle del pedido seleccionado
 */
function mostrarTarjetaPedido(p) {
  const tarjeta = document.getElementById('tarjeta-pedido-mapa');
  const dato = (etiqueta, valor) => `
    <div class="min-w-0">
      <div class="text-[11px] text-slate-500">${etiqueta}</div>
      <div class="text-xs font-medium text-slate-900 truncate">${valor}</div>
    </div>`;
  tarjeta.innerHTML = `
    <div class="flex items-start justify-between gap-3">
      <h3 class="text-lg font-medium text-slate-900">Pedido ${escaparHtml(p.codigo_seguimiento)}</h3>
      <div class="flex items-center gap-2 shrink-0">
        ${pastillaEstado(p.estado)}
        <button class="boton-icono !w-7 !h-7" aria-label="Cerrar detalle" onclick="document.getElementById('tarjeta-pedido-mapa').classList.add('hidden')">${svgIcono('cerrar', 12)}</button>
      </div>
    </div>
    <div class="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-3">
      ${dato('Desde', 'Almacén Central')}
      ${dato('Hasta', `${escaparHtml(p.direccion_texto)}, ${escaparHtml(p.distrito)}`)}
      ${dato('Cliente', escaparHtml(p.cliente_nombre))}
      ${dato('Peso', `${parseFloat(p.peso_kg).toFixed(1)} kg`)}
      ${dato('Ventana', `${p.ventana_inicio.slice(0, 5)} – ${p.ventana_fin.slice(0, 5)}`)}
    </div>`;
  tarjeta.classList.remove('hidden');
}

/**
 * Cancela un pedido con confirmación
 */
window.cancelarPedido = async function (id) {
  if (!confirm('¿Desea cancelar este pedido del despacho diario?')) return;

  try {
    const res = await apiFetch(`${API_BASE}/pedidos/${id}/cancelar`, { method: 'PATCH' });
    const json = await res.json();
    if (json.ok) {
      cargarEstadisticas();
      cargarPedidos();
    } else {
      alert(`No se pudo cancelar: ${json.error}`);
    }
  } catch (e) {
    alert('Error al cancelar el pedido');
  }
};

window.abrirEditarPedido = function (id) {
  const p = todosLosPedidos.find(x => x.id === id);
  if (!p) return;
  const esConductor = obtenerSesion()?.usuario?.rol === 'CONDUCTOR';

  document.getElementById('ep-id').value = p.id;
  document.getElementById('ep-cliente').value = p.cliente_nombre || '';
  document.getElementById('ep-telefono').value = p.cliente_telefono || '';
  document.getElementById('ep-distrito').value = p.distrito || 'Huancayo Cercado';
  document.getElementById('ep-estado').value = p.estado || 'REGISTRADO';
  document.getElementById('ep-direccion').value = p.direccion_texto || '';
  document.getElementById('ep-inicio').value = String(p.ventana_inicio || '08:30').slice(0, 5);
  document.getElementById('ep-fin').value = String(p.ventana_fin || '11:30').slice(0, 5);
  document.getElementById('ep-peso').value = parseFloat(p.peso_kg || 1);
  document.getElementById('ep-prioridad').value = String(p.prioridad || 3);
  document.getElementById('ep-observaciones').value = p.observaciones || '';

  ['ep-cliente', 'ep-telefono', 'ep-distrito', 'ep-direccion', 'ep-inicio', 'ep-fin', 'ep-peso', 'ep-prioridad']
    .forEach(campoId => {
      document.getElementById(campoId).disabled = esConductor;
    });

  document.getElementById('modal-editar-pedido').classList.remove('hidden');
};

async function guardarEdicionPedido(e) {
  e.preventDefault();
  const id = document.getElementById('ep-id').value;
  const esConductor = obtenerSesion()?.usuario?.rol === 'CONDUCTOR';

  const payload = esConductor
    ? {
        estado: document.getElementById('ep-estado').value,
        observaciones: document.getElementById('ep-observaciones').value.trim(),
      }
    : {
        cliente_nombre: document.getElementById('ep-cliente').value.trim(),
        cliente_telefono: document.getElementById('ep-telefono').value.trim(),
        distrito: document.getElementById('ep-distrito').value,
        estado: document.getElementById('ep-estado').value,
        direccion_texto: document.getElementById('ep-direccion').value.trim(),
        ventana_inicio: document.getElementById('ep-inicio').value,
        ventana_fin: document.getElementById('ep-fin').value,
        peso_kg: parseFloat(document.getElementById('ep-peso').value),
        prioridad: parseInt(document.getElementById('ep-prioridad').value, 10),
        observaciones: document.getElementById('ep-observaciones').value.trim(),
      };

  try {
    const res = await apiFetch(`${API_BASE}/pedidos/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!json.ok) {
      alert(`No se pudo actualizar el pedido: ${json.error}`);
      return;
    }
    cerrarModal('modal-editar-pedido');
    cargarEstadisticas();
    cargarPedidos();
  } catch (err) {
    alert('Error al actualizar el pedido');
  }
}

window.eliminarPedido = async function (id) {
  if (!confirm('¿Eliminar definitivamente este pedido? Esta acción no se puede deshacer.')) return;
  try {
    const res = await apiFetch(`${API_BASE}/pedidos/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!json.ok) {
      alert(`No se pudo eliminar: ${json.error}`);
      return;
    }
    cargarEstadisticas();
    cargarPedidos();
  } catch (err) {
    alert('Error al eliminar el pedido');
  }
};

/**
 * Carga el módulo de Gestión de Flota (US-008).
 * El administrador ve también los vehículos dados de baja y puede registrar o cambiar su estado.
 */
const TIPOS_VEHICULO = { CAMIONETA: 'Camioneta', FURGON_MEDIANO: 'Furgón mediano', FURGON_GRANDE: 'Furgón grande' };

let flotaActual = [];

async function cargarFlota() {
  const lista = document.getElementById('flota-lista');
  const puedeEditar = tienePermiso('vehiculos', 'editar');
  const puedeEliminar = tienePermiso('vehiculos', 'eliminar');
  lista.innerHTML = '<div class="text-center py-6 text-slate-400 col-span-full">Consultando vehículos de la flota...</div>';

  try {
    const res = await apiFetch(`${API_BASE}/vehiculos${puedeEditar ? '?todos=true' : ''}`);
    const json = await res.json();
    const vehiculos = json.data || [];
    flotaActual = vehiculos;

    if (vehiculos.length === 0) {
      lista.innerHTML = '<div class="text-center py-6 text-slate-400 col-span-full">No hay vehículos registrados en la flota.</div>';
      return;
    }

    lista.innerHTML = '';
    vehiculos.forEach(v => {
      const card = document.createElement('div');
      card.className = `bg-white rounded-2xl p-5 shadow-sm flex flex-col justify-between transition ${v.activo ? '' : 'opacity-60'}`;

      const tagCombustible = v.tipo_combustible === 'GNV'
        ? '<span class="pastilla pastilla-celeste">GNV</span>'
        : '<span class="pastilla pastilla-navy">Diésel</span>';

      const accionAdmin = (puedeEditar || puedeEliminar) ? `
        <div class="mt-4 flex flex-wrap gap-2">
          ${puedeEditar ? `
            <button class="flex-1 text-xs font-medium px-3 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              onclick="abrirEditarVehiculo('${v.id}')">Editar</button>
            <button class="flex-1 text-xs font-medium px-3 py-2 rounded-full transition ${v.activo
              ? 'bg-amber-50 hover:bg-amber-100 text-amber-700'
              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'}"
              onclick="cambiarEstadoVehiculo('${v.id}', ${!v.activo})">
              ${v.activo ? 'Dar de baja' : 'Reactivar'}
            </button>` : ''}
          ${puedeEliminar ? `
            <button class="text-xs font-medium px-3 py-2 rounded-full bg-red-50 hover:bg-red-100 text-red-700 transition"
              onclick="eliminarVehiculo('${v.id}')">Eliminar</button>` : ''}
        </div>` : '';

      card.innerHTML = `
        <div class="flex justify-between items-start mb-2">
          <div>
            <span class="pastilla pastilla-suave">${v.placa}</span>
            ${v.activo ? '' : '<span class="ml-1 text-[10px] font-medium text-slate-500">DE BAJA</span>'}
            <h4 class="font-medium text-slate-900 text-sm mt-1">${v.marca} ${v.modelo}</h4>
          </div>
          ${tagCombustible}
        </div>
        <div class="text-xs text-slate-600 space-y-1 mt-2 pt-2 border-t border-slate-200">
          <div class="flex justify-between">
            <span class="text-slate-400">Tipo:</span>
            <span class="font-medium text-slate-800">${TIPOS_VEHICULO[v.tipo_vehiculo] || v.tipo_vehiculo}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-400">Capacidad Máxima:</span>
            <span class="font-medium text-slate-800">${parseFloat(v.capacidad_peso_kg).toFixed(0)} kg / ${parseFloat(v.capacidad_volumen_m3).toFixed(1)} m³</span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-400">Rendimiento:</span>
            <span class="font-medium text-slate-800">${v.consumo_gal_km} gal/km</span>
          </div>
        </div>
        ${accionAdmin}
      `;
      lista.appendChild(card);
    });

  } catch (err) {
    lista.innerHTML = '<div class="text-center py-6 text-red-500 col-span-full">Error al cargar la flota de vehículos.</div>';
  }
}

/**
 * Registra un vehículo nuevo en la flota (solo administrador)
 */
async function registrarVehiculo(e) {
  e.preventDefault();
  const btn = document.getElementById('btn-guardar-vehiculo');
  btn.disabled = true;

  const payload = {
    placa: document.getElementById('v-placa').value.trim(),
    marca: document.getElementById('v-marca').value.trim(),
    modelo: document.getElementById('v-modelo').value.trim(),
    tipo_vehiculo: document.getElementById('v-tipo').value,
    capacidad_peso_kg: parseFloat(document.getElementById('v-peso').value),
    capacidad_volumen_m3: parseFloat(document.getElementById('v-volumen').value),
    consumo_gal_km: parseFloat(document.getElementById('v-consumo').value),
    tipo_combustible: document.getElementById('v-combustible').value,
  };

  try {
    const res = await apiFetch(`${API_BASE}/vehiculos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!json.ok) {
      const detalle = json.detalles ? `\n${json.detalles.map(d => `• ${d.mensaje}`).join('\n')}` : '';
      alert(`No se pudo registrar el vehículo: ${json.error}${detalle}`);
      return;
    }
    document.getElementById('form-vehiculo').reset();
    document.getElementById('v-consumo').value = '0.12';
    await cargarFlota();
    cargarEstadisticas();
  } catch (err) {
    alert('Error al registrar el vehículo');
  } finally {
    btn.disabled = false;
  }
}

/**
 * Da de baja o reactiva un vehículo (solo administrador)
 */
window.cambiarEstadoVehiculo = async function (id, activo) {
  if (!activo && !confirm('¿Dar de baja este vehículo? Dejará de usarse en la optimización de rutas.')) return;

  try {
    const res = await apiFetch(`${API_BASE}/vehiculos/${id}/estado`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activo }),
    });
    const json = await res.json();
    if (!json.ok) {
      alert(`No se pudo actualizar el vehículo: ${json.error}`);
      return;
    }
    await cargarFlota();
    cargarEstadisticas();
  } catch (err) {
    alert('Error al actualizar el vehículo');
  }
};

window.abrirEditarVehiculo = function (id) {
  const v = flotaActual.find(x => x.id === id);
  if (!v) return;
  document.getElementById('ev-id').value = v.id;
  document.getElementById('ev-placa').value = v.placa;
  document.getElementById('ev-tipo').value = v.tipo_vehiculo || 'FURGON_MEDIANO';
  document.getElementById('ev-marca').value = v.marca || '';
  document.getElementById('ev-modelo').value = v.modelo || '';
  document.getElementById('ev-peso').value = parseFloat(v.capacidad_peso_kg);
  document.getElementById('ev-volumen').value = parseFloat(v.capacidad_volumen_m3);
  document.getElementById('ev-consumo').value = parseFloat(v.consumo_gal_km);
  document.getElementById('ev-combustible').value = v.tipo_combustible || 'DIESEL';
  document.getElementById('modal-editar-vehiculo').classList.remove('hidden');
};

async function guardarEdicionVehiculo(e) {
  e.preventDefault();
  const id = document.getElementById('ev-id').value;
  try {
    const res = await apiFetch(`${API_BASE}/vehiculos/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        placa: document.getElementById('ev-placa').value.trim(),
        tipo_vehiculo: document.getElementById('ev-tipo').value,
        marca: document.getElementById('ev-marca').value.trim(),
        modelo: document.getElementById('ev-modelo').value.trim(),
        capacidad_peso_kg: parseFloat(document.getElementById('ev-peso').value),
        capacidad_volumen_m3: parseFloat(document.getElementById('ev-volumen').value),
        consumo_gal_km: parseFloat(document.getElementById('ev-consumo').value),
        tipo_combustible: document.getElementById('ev-combustible').value,
      }),
    });
    const json = await res.json();
    if (!json.ok) {
      alert(`No se pudo actualizar el vehículo: ${json.error}`);
      return;
    }
    cerrarModal('modal-editar-vehiculo');
    await cargarFlota();
    cargarEstadisticas();
  } catch (err) {
    alert('Error al actualizar el vehículo');
  }
}

window.eliminarVehiculo = async function (id) {
  if (!confirm('¿Eliminar definitivamente este vehículo de la flota?')) return;
  try {
    const res = await apiFetch(`${API_BASE}/vehiculos/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!json.ok) {
      alert(`No se pudo eliminar el vehículo: ${json.error}`);
      return;
    }
    await cargarFlota();
    cargarEstadisticas();
  } catch (err) {
    alert('Error al eliminar el vehículo');
  }
};

let usuariosActuales = [];

function renderizarMatrizRBAC() {
  const tbody = document.getElementById('rbac-matriz-tbody');
  if (!tbody) return;
  const formato = (acciones) => (acciones && acciones.length ? acciones.join(', ') : 'Sin acceso');
  tbody.innerHTML = Object.entries(PERMISOS_POR_ROL).map(([rol, p]) => `
    <tr>
      <td class="py-2.5 px-3 font-medium text-slate-900">${escaparHtml(rol)}</td>
      <td class="py-2.5 px-3">${formato(p.dashboard)}</td>
      <td class="py-2.5 px-3">${formato(p.pedidos)}</td>
      <td class="py-2.5 px-3">${formato(p.vehiculos)}</td>
      <td class="py-2.5 px-3">${formato(p.rutas)}</td>
      <td class="py-2.5 px-3">${formato(p.usuarios)}</td>
      <td class="py-2.5 px-3">${formato(p.auditoria)}</td>
    </tr>
  `).join('');
}

/**
 * Carga el módulo de Usuarios (US-007 / US-014, solo administrador)
 */
async function cargarUsuarios() {
  renderizarMatrizRBAC();
  const tbody = document.getElementById('usuarios-tbody');
  const miId = obtenerSesion().usuario.id;
  tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-slate-400">Cargando usuarios...</td></tr>';

  try {
    const res = await apiFetch(`${API_BASE}/usuarios`);
    const json = await res.json();
    if (!json.ok) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-8 text-red-500">${escaparHtml(json.error)}</td></tr>`;
      return;
    }
    usuariosActuales = json.data || [];
    if (usuariosActuales.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-slate-400">No hay usuarios registrados.</td></tr>';
      return;
    }

    const puedeEditar = tienePermiso('usuarios', 'editar');
    const puedeEliminar = tienePermiso('usuarios', 'eliminar');

    tbody.innerHTML = usuariosActuales.map(u => {
      const esYo = u.id === miId;
      const estiloRol = u.rol === 'ADMIN'
        ? 'pastilla-navy'
        : u.rol === 'CONDUCTOR'
          ? 'pastilla-naranja'
          : u.rol === 'AUDITOR'
            ? 'pastilla-suave'
            : 'pastilla-celeste';
      const rolBadge = `<span class="pastilla ${estiloRol}">${escaparHtml(ETIQUETAS_ROL[u.rol] || u.rol)}</span>${u.permisos_personalizados ? ' <span class="pastilla pastilla-suave ml-1">Personalizado</span>' : ''}`;
      const estadoBadge = u.activo
        ? '<span class="text-emerald-700 font-medium">Activo</span>'
        : '<span class="text-slate-400 font-medium">Inactivo</span>';
      const acciones = esYo
        ? '<span class="text-[11px] text-slate-400 italic">Su cuenta</span>'
        : `${puedeEditar ? `<button class="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-md text-[11px] font-medium transition"
             onclick="abrirEditarUsuario('${u.id}')">Editar</button>
           <button class="${u.activo ? 'bg-amber-50 hover:bg-amber-100 text-amber-700' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'} px-2.5 py-1 rounded-md text-[11px] font-medium transition"
             onclick="actualizarUsuario('${u.id}', { activo: ${!u.activo} })">
             ${u.activo ? 'Desactivar' : 'Activar'}
           </button>` : ''}
           ${puedeEliminar ? `<button class="bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1 rounded-md text-[11px] font-medium transition"
             onclick="eliminarUsuario('${u.id}')">Eliminar</button>` : ''}`;
      return `
        <tr class="hover:bg-slate-50/80 ${u.activo ? '' : 'opacity-60'}">
          <td class="py-3 px-3.5 font-medium text-slate-900">${escaparHtml(u.nombre_completo)}</td>
          <td class="py-3 px-3.5">${escaparHtml(u.email)}</td>
          <td class="py-3 px-3.5">${rolBadge}</td>
          <td class="py-3 px-3.5 font-mono">${u.pedidos_registrados}</td>
          <td class="py-3 px-3.5">${estadoBadge}</td>
          <td class="py-3 px-3.5 text-right space-x-1.5 whitespace-nowrap">${acciones}</td>
        </tr>`;
    }).join('');
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-red-500">Error al cargar los usuarios.</td></tr>';
  }
}

const ACCIONES_CRUD = ['leer', 'crear', 'editar', 'eliminar'];

function leerCheckboxesPermisosUsuario() {
  const resultado = {};
  for (const recurso of Object.keys(RECURSOS_Y_ACCIONES)) {
    resultado[recurso] = [];
  }
  document.querySelectorAll('#eu-permisos-tbody input[type="checkbox"]:checked').forEach(cb => {
    const rec = cb.dataset.recurso;
    const acc = cb.dataset.accion;
    if (resultado[rec] && !resultado[rec].includes(acc)) {
      resultado[rec].push(acc);
    }
  });
  return resultado;
}

function sonPermisosIgualesAlRol(permisos, rol) {
  const base = PERMISOS_POR_ROL[rol] || {};
  return Object.keys(RECURSOS_Y_ACCIONES).every(recurso => {
    const a = [...(permisos[recurso] || [])].sort().join(',');
    const b = [...(base[recurso] || [])].sort().join(',');
    return a === b;
  });
}

function permisosPersonalizadosModificados() {
  const rol = document.getElementById('eu-rol').value;
  return !sonPermisosIgualesAlRol(leerCheckboxesPermisosUsuario(), rol);
}

function actualizarIndicadorPermisosUsuario(rol) {
  const el = document.getElementById('eu-permisos-estado');
  if (!el) return;
  const personalizado = !sonPermisosIgualesAlRol(leerCheckboxesPermisosUsuario(), rol);
  el.textContent = personalizado
    ? 'Permisos personalizados activos (anulan los permisos base del rol).'
    : `Usando permisos predeterminados del rol ${ETIQUETAS_ROL[rol] || rol}.`;
}

function pintarCheckboxesPermisosUsuario(permisosActivos, rol) {
  const tbody = document.getElementById('eu-permisos-tbody');
  if (!tbody) return;
  tbody.innerHTML = Object.entries(RECURSOS_Y_ACCIONES).map(([recurso, cfg]) => {
    const actuales = Array.isArray(permisosActivos?.[recurso]) ? permisosActivos[recurso] : [];
    const celdas = ACCIONES_CRUD.map(accion => {
      if (!cfg.acciones.includes(accion)) {
        return '<td class="py-2 px-3 text-center text-slate-300">—</td>';
      }
      const checked = actuales.includes(accion) ? 'checked' : '';
      return `
        <td class="py-2 px-3 text-center">
          <input type="checkbox" class="h-3.5 w-3.5 accent-emerald-600 cursor-pointer"
            data-recurso="${recurso}" data-accion="${accion}" ${checked}
            aria-label="${cfg.etiqueta} - ${accion}" />
        </td>`;
    }).join('');
    return `
      <tr class="hover:bg-slate-50/70">
        <td class="py-2 px-3 font-medium text-slate-800">${escaparHtml(cfg.etiqueta)}</td>
        ${celdas}
      </tr>`;
  }).join('');

  tbody.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => actualizarIndicadorPermisosUsuario(document.getElementById('eu-rol').value));
  });
  actualizarIndicadorPermisosUsuario(rol);
}

window.abrirEditarUsuario = function (id) {
  const u = usuariosActuales.find(x => x.id === id);
  if (!u) return;
  document.getElementById('eu-id').value = u.id;
  document.getElementById('eu-nombre').value = u.nombre_completo || '';
  document.getElementById('eu-email').value = u.email || '';
  document.getElementById('eu-rol').value = u.rol || 'USUARIO';
  document.getElementById('eu-password').value = '';
  const permisosIniciales = u.permisos_efectivos || PERMISOS_POR_ROL[u.rol] || {};
  pintarCheckboxesPermisosUsuario(permisosIniciales, u.rol || 'USUARIO');
  document.getElementById('modal-editar-usuario').classList.remove('hidden');
};

async function guardarEdicionUsuario(e) {
  e.preventDefault();
  const id = document.getElementById('eu-id').value;
  const rol = document.getElementById('eu-rol').value;
  const permisosSeleccionados = leerCheckboxesPermisosUsuario();
  const esBase = sonPermisosIgualesAlRol(permisosSeleccionados, rol);

  const payload = {
    nombre_completo: document.getElementById('eu-nombre').value.trim(),
    email: document.getElementById('eu-email').value.trim(),
    rol,
    permisos_personalizados: esBase ? null : permisosSeleccionados,
  };
  const passwordNueva = document.getElementById('eu-password').value;
  if (passwordNueva) payload.password = passwordNueva;

  try {
    const res = await apiFetch(`${API_BASE}/usuarios/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!json.ok) {
      alert(`No se pudo actualizar el usuario: ${json.error}`);
      return;
    }
    cerrarModal('modal-editar-usuario');
    await cargarUsuarios();
  } catch (err) {
    alert('Error al actualizar el usuario');
  }
}

window.eliminarUsuario = async function (id) {
  if (!confirm('¿Eliminar definitivamente esta cuenta de usuario?')) return;
  try {
    const res = await apiFetch(`${API_BASE}/usuarios/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!json.ok) {
      alert(`No se pudo eliminar el usuario: ${json.error}`);
      return;
    }
    await cargarUsuarios();
  } catch (err) {
    alert('Error al eliminar el usuario');
  }
};

async function cargarAuditoria() {
  const tbody = document.getElementById('auditoria-tbody');
  if (!tbody) return;
  const resultado = document.getElementById('filtro-audit-resultado')?.value || '';
  tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-slate-400">Cargando registros de auditoría...</td></tr>';

  try {
    const qs = resultado ? `?resultado=${encodeURIComponent(resultado)}&limit=50` : '?limit=50';
    const res = await apiFetch(`${API_BASE}/auditoria${qs}`);
    const json = await res.json();
    if (!json.ok) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-8 text-red-500">${escaparHtml(json.error)}</td></tr>`;
      return;
    }
    const rows = json.data || [];
    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-slate-400">Sin eventos registrados aún.</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map(r => {
      const badge = r.resultado === 'EXITO'
        ? '<span class="pastilla pastilla-celeste">Éxito</span>'
        : r.resultado === 'BLOQUEADO'
          ? '<span class="pastilla pastilla-naranja">Bloqueado</span>'
          : '<span class="pastilla pastilla-gris">Fallo</span>';
      return `
        <tr class="hover:bg-slate-50/80">
          <td class="py-2.5 px-3 font-mono text-[11px]">${escaparHtml(new Date(r.created_at).toISOString().replace('T', ' ').slice(0, 19))} UTC</td>
          <td class="py-2.5 px-3 font-medium text-slate-900">${escaparHtml(r.evento)}</td>
          <td class="py-2.5 px-3">${escaparHtml(r.recurso)}</td>
          <td class="py-2.5 px-3">${escaparHtml(r.usuario_email || r.usuario_id || 'Anónimo')}</td>
          <td class="py-2.5 px-3 font-mono">${escaparHtml(r.ip_origen || '--')}</td>
          <td class="py-2.5 px-3">${badge}</td>
        </tr>`;
    }).join('');
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-red-500">Error al cargar los registros de auditoría.</td></tr>';
  }
}

async function registrarUsuario(e) {
  e.preventDefault();
  const btn = document.getElementById('btn-guardar-usuario');
  btn.disabled = true;

  try {
    const res = await apiFetch(`${API_BASE}/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre_completo: document.getElementById('u-nombre').value.trim(),
        email: document.getElementById('u-email').value.trim(),
        password: document.getElementById('u-password').value,
        rol: document.getElementById('u-rol').value,
      }),
    });
    const json = await res.json();
    if (!json.ok) {
      const detalle = json.detalles ? `\n${json.detalles.map(d => `• ${d.mensaje}`).join('\n')}` : '';
      alert(`No se pudo registrar el usuario: ${json.error}${detalle}`);
      return;
    }
    document.getElementById('form-usuario').reset();
    await cargarUsuarios();
  } catch (err) {
    alert('Error al registrar el usuario');
  } finally {
    btn.disabled = false;
  }
}

window.actualizarUsuario = async function (id, cambios) {
  if (cambios.activo === false && !confirm('¿Desactivar esta cuenta? La persona ya no podrá iniciar sesión.')) return;

  try {
    const res = await apiFetch(`${API_BASE}/usuarios/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cambios),
    });
    const json = await res.json();
    if (!json.ok) {
      alert(`No se pudo actualizar el usuario: ${json.error}`);
      return;
    }
    await cargarUsuarios();
  } catch (err) {
    alert('Error al actualizar el usuario');
  }
};

/**
 * Exporta los pedidos actuales a formato CSV descargable
 */
function exportarPedidosCSV() {
  if (!todosLosPedidos || todosLosPedidos.length === 0) {
    alert('No hay pedidos registrados para exportar.');
    return;
  }

  const headers = ['Codigo', 'Cliente', 'Telefono', 'Distrito', 'Direccion', 'Latitud', 'Longitud', 'Ventana_Inicio', 'Ventana_Fin', 'Peso_kg', 'Volumen_m3', 'Prioridad', 'Estado'];
  const filas = todosLosPedidos.map(p => [
    p.codigo_seguimiento,
    `"${p.cliente_nombre.replace(/"/g, '""')}"`,
    p.cliente_telefono || '',
    p.distrito,
    `"${p.direccion_texto.replace(/"/g, '""')}"`,
    p.latitud,
    p.longitud,
    p.ventana_inicio,
    p.ventana_fin,
    p.peso_kg,
    p.volumen_m3,
    p.prioridad,
    p.estado
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...filas.map(f => f.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `EcoLogCity_Pedidos_Huancayo_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}


// -------------------------------------------------------------
// DIRECTORIO DE RUTAS (US-015): planificación automática, sin botón
// -------------------------------------------------------------
let singleRouteLayerGroup = L.layerGroup();
let mapaRutas = null;
let capaRutas = null;
let planRutas = null;
// Índice de la ruta abierta; null = ninguna seleccionada (el mapa queda vacío)
let rutaSeleccionada = 0;
const filtrosRuta = { distrito: 'TODOS', vehiculo: 'TODOS', texto: '' };
const marcadoresParada = new Map();
const cacheTrazos = new Map();

function initMapaRutas() {
  mapaRutas = L.map('mapa-rutas', { zoomControl: false }).setView(HUANCAYO_CENTER, 13);
  L.control.zoom({ position: 'topright' }).addTo(mapaRutas);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    className: 'tiles-claros',
    attribution: '© OpenStreetMap contributors | EcoLogCity'
  }).addTo(mapaRutas);
  capaRutas = L.layerGroup().addTo(mapaRutas);

  const texto = document.getElementById('filtro-ruta-texto');
  texto.addEventListener('input', () => { filtrosRuta.texto = texto.value.trim().toLowerCase(); aplicarFiltrosRuta(); });
  document.getElementById('filtro-ruta-distrito').addEventListener('change', (e) => { filtrosRuta.distrito = e.target.value; aplicarFiltrosRuta(); });
  document.getElementById('filtro-ruta-vehiculo').addEventListener('change', (e) => { filtrosRuta.vehiculo = e.target.value; aplicarFiltrosRuta(); });
  document.getElementById('btn-limpiar-filtros-ruta').addEventListener('click', () => {
    Object.assign(filtrosRuta, { distrito: 'TODOS', vehiculo: 'TODOS', texto: '' });
    texto.value = '';
    document.getElementById('filtro-ruta-distrito').value = 'TODOS';
    document.getElementById('filtro-ruta-vehiculo').value = 'TODOS';
    aplicarFiltrosRuta();
  });
}

/**
 * Pide el plan vigente al backend. El plan se recalcula solo (al registrar o cancelar
 * pedidos y al cambiar la flota); aquí solo se consulta y se dibuja.
 */
async function cargarRutas() {
  if (!mapaRutas) initMapaRutas();
  mapaRutas.invalidateSize();
  const lista = document.getElementById('rutas-lista');

  try {
    const res = await apiFetch(`${API_BASE}/rutas`);
    const json = await res.json();
    if (!json.ok) {
      lista.innerHTML = `<div class="bg-white rounded-2xl p-5 text-sm text-red-600">${escaparHtml(json.error)}</div>`;
      return;
    }
    planRutas = json.data;
    if (rutaSeleccionada !== null && rutaSeleccionada >= planRutas.rutas.length) rutaSeleccionada = planRutas.rutas.length ? 0 : null;
    llenarOpcionesFiltroRuta();
    renderizarResumenRutas();
    aplicarFiltrosRuta();
  } catch (err) {
    lista.innerHTML = '<div class="bg-white rounded-2xl p-5 text-sm text-red-600">No se pudo obtener el plan de rutas.</div>';
  }
}

const colorRuta = (idx) => MARCA.rutas[idx % MARCA.rutas.length];
const formatoMinutos = (min) => (min >= 60 ? `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m` : `${min} min`);
const hayFiltroRuta = () => filtrosRuta.distrito !== 'TODOS' || filtrosRuta.texto !== '';

/** Distritos y vehículos presentes en el plan, para los selectores de filtro */
function llenarOpcionesFiltroRuta() {
  const distritos = new Set();
  planRutas.rutas.forEach(r => r.paradas.forEach(p => distritos.add(p.distrito)));
  planRutas.pedidos_sin_asignar.forEach(p => distritos.add(p.distrito));
  const llenar = (id, opciones, todos) => {
    const select = document.getElementById(id);
    const actual = select.value;
    select.innerHTML = `<option value="TODOS">${todos}</option>` +
      opciones.map(([valor, texto]) => `<option value="${escaparHtml(valor)}">${escaparHtml(texto)}</option>`).join('');
    select.value = opciones.some(([valor]) => valor === actual) ? actual : 'TODOS';
  };
  llenar('filtro-ruta-distrito', [...distritos].sort().map(d => [d, d]), 'Todos los distritos');
  llenar('filtro-ruta-vehiculo', planRutas.rutas.map(r => [r.vehiculo.placa, r.vehiculo.placa]), 'Todos los vehículos');
  filtrosRuta.distrito = document.getElementById('filtro-ruta-distrito').value;
  filtrosRuta.vehiculo = document.getElementById('filtro-ruta-vehiculo').value;
}

/** ¿La parada cumple el filtro de distrito y el texto buscado? */
function paradaCoincide(p) {
  if (filtrosRuta.distrito !== 'TODOS' && p.distrito !== filtrosRuta.distrito) return false;
  if (!filtrosRuta.texto) return true;
  return [p.cliente, p.direccion, p.codigo].some(v => String(v || '').toLowerCase().includes(filtrosRuta.texto));
}

/** Paradas de la ruta que pasan el filtro, con su número original dentro de la ruta */
function paradasVisibles(ruta) {
  return ruta.paradas.map((p, i) => ({ ...p, numero: i + 1 })).filter(paradaCoincide);
}

/** Índices de las rutas que se muestran con los filtros actuales */
function rutasVisibles() {
  return planRutas.rutas
    .map((ruta, idx) => idx)
    .filter(idx => {
      const ruta = planRutas.rutas[idx];
      if (filtrosRuta.vehiculo !== 'TODOS' && ruta.vehiculo.placa !== filtrosRuta.vehiculo) return false;
      return paradasVisibles(ruta).length > 0;
    });
}

function aplicarFiltrosRuta() {
  const visibles = rutasVisibles();
  // Si la ruta abierta quedó fuera del filtro, se abre la primera visible
  if (rutaSeleccionada !== null && !visibles.includes(rutaSeleccionada)) rutaSeleccionada = visibles.length ? visibles[0] : null;
  renderizarListaRutas();
  dibujarRutaSeleccionada();
}

function renderizarResumenRutas() {
  const r = planRutas.resumen;
  const chip = (etiqueta, valor) => `
    <div class="bg-white rounded-xl px-3 py-2">
      <div class="text-[11px] text-slate-500">${etiqueta}</div>
      <div class="text-sm font-medium text-slate-900">${valor}</div>
    </div>`;
  document.getElementById('rutas-resumen').innerHTML =
    chip('Distancia', `${r.distancia_total_km} km`) +
    chip('Ahorro', `${r.ahorro_estimado_km} km`) +
    chip('CO₂ evitado', `${r.emisiones_evitadas_kg_co2} kg`);
  const hora = new Date(planRutas.generado_en).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
  document.getElementById('rutas-actualizado').textContent = `Actualizado ${hora}`;
}

/**
 * Lista de rutas al estilo de la referencia: cada ruta es una tarjeta;
 * la seleccionada se expande con ocupación, datos y paradas.
 */
function renderizarListaRutas() {
  const lista = document.getElementById('rutas-lista');
  const { rutas, pedidos_sin_asignar: sinAsignarTodos, aviso } = planRutas;
  const visibles = rutasVisibles();

  if (rutas.length === 0) {
    lista.innerHTML = `<div class="bg-white rounded-2xl p-5 text-sm text-slate-500">${escaparHtml(aviso || 'No hay pedidos pendientes de entrega.')}</div>`;
  } else if (visibles.length === 0) {
    lista.innerHTML = '<div class="bg-white rounded-2xl p-5 text-sm text-slate-500">Ninguna ruta coincide con los filtros.</div>';
  } else {
    lista.innerHTML = visibles.map(idx => tarjetaRuta(rutas[idx], idx, idx === rutaSeleccionada)).join('');
  }

  const sinAsignar = filtrosRuta.vehiculo === 'TODOS' ? sinAsignarTodos.filter(paradaCoincide) : [];
  if (sinAsignar.length > 0) {
    lista.innerHTML += `
      <div class="tarjeta-ruta cursor-default">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="text-[15px] font-medium text-slate-900">Pedidos sin asignar</div>
            <div class="text-xs text-slate-500">No caben en la flota activa</div>
          </div>
          <span class="pastilla pastilla-gris">${sinAsignar.length}</span>
        </div>
        <ul class="mt-3 space-y-1.5 text-xs text-slate-600">
          ${sinAsignar.map(p => `<li class="flex justify-between gap-2"><span class="truncate">${escaparHtml(p.cliente)} · ${escaparHtml(p.distrito)}</span><span class="shrink-0">${p.peso_kg} kg</span></li>`).join('')}
        </ul>
      </div>`;
  }

  // Clic en una ruta: la abre y dibuja su trazado; clic en la ruta abierta: la cierra
  lista.querySelectorAll('[data-ruta]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.ruta, 10);
      rutaSeleccionada = rutaSeleccionada === idx ? null : idx;
      renderizarListaRutas();
      dibujarRutaSeleccionada();
    });
  });
  lista.querySelectorAll('[data-parada]').forEach(btn => {
    btn.addEventListener('click', () => enfocarParada(btn.dataset.parada));
  });
}

function tarjetaRuta(ruta, idx, abierta) {
  const v = ruta.vehiculo;
  const visibles = paradasVisibles(ruta);
  const distritos = [...new Set(ruta.paradas.map(p => p.distrito))];
  const textoDistritos = distritos.slice(0, 2).join(', ') + (distritos.length > 2 ? ` +${distritos.length - 2}` : '');
  const textoParadas = hayFiltroRuta()
    ? `${visibles.length} de ${ruta.paradas.length} paradas`
    : `${ruta.paradas.length} ${ruta.paradas.length === 1 ? 'parada' : 'paradas'}`;

  const cabecera = `
    <span class="flex items-start justify-between gap-3 w-full">
      <span class="min-w-0">
        <span class="flex items-center gap-2 text-[15px] font-medium text-slate-900">
          <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${colorRuta(idx)}"></span>
          <span class="truncate">Ruta ${idx + 1} · ${escaparHtml(v.placa)}</span>
        </span>
        <span class="flex text-xs text-slate-500 gap-1"><span class="truncate">${escaparHtml(textoDistritos)}</span><span class="shrink-0">· ${textoParadas}</span></span>
      </span>
      <span class="flex items-center gap-2 shrink-0">
        <span class="pastilla pastilla-celeste">Planificada</span>
        <svg class="w-4 h-4 text-slate-400 transition-transform ${abierta ? 'rotate-180' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M6 9l6 6 6-6"/></svg>
      </span>
    </span>`;

  if (!abierta) {
    return `<button class="tarjeta-ruta" data-ruta="${idx}" aria-expanded="false" title="Ver trazado de la ruta">${cabecera}</button>`;
  }

  const dato = (etiqueta, valor) => `
    <div><div class="text-[11px] text-slate-500">${etiqueta}</div><div class="text-xs font-medium text-slate-900">${valor}</div></div>`;
  return `
    <div class="tarjeta-ruta cursor-default" aria-expanded="true">
      <button class="w-full text-left" data-ruta="${idx}" title="Cerrar ruta">${cabecera}</button>
      <div class="mt-4">
        <div class="flex justify-between text-xs text-slate-600 mb-1.5"><span>Ocupación</span><span>${ruta.ocupacion_pct}%</span></div>
        <div class="w-full bg-slate-100 rounded-full h-1.5"><div class="bg-slate-900 h-1.5 rounded-full" style="width:${Math.min(100, ruta.ocupacion_pct)}%"></div></div>
      </div>
      <div class="mt-4 grid grid-cols-3 gap-2">
        ${dato('Desde', 'Almacén Central')}
        ${dato('Carga', `${ruta.peso_total_kg} kg`)}
        ${dato('Tiempo est.', formatoMinutos(ruta.tiempo_estimado_min))}
      </div>
      <ol class="mt-4 space-y-1">
        ${visibles.map(p => `
          <li>
            <button class="w-full flex items-center gap-3 text-xs text-left rounded-xl px-2 py-1.5 -mx-2 hover:bg-slate-100 transition" data-parada="${escaparHtml(p.id)}" title="Ver en el mapa">
              <span class="h-6 w-6 shrink-0 rounded-full text-white flex items-center justify-center text-[11px]" style="background:${colorRuta(idx)}">${p.numero}</span>
              <span class="min-w-0 flex-1"><span class="block truncate font-medium text-slate-900">${escaparHtml(p.cliente)}</span><span class="block truncate text-slate-500">${escaparHtml(p.direccion)}, ${escaparHtml(p.distrito)}</span></span>
              <span class="shrink-0 text-slate-500">${String(p.ventana_inicio).slice(0, 5)}</span>
            </button>
          </li>`).join('')}
      </ol>
      <div class="mt-4 pt-4 border-t border-slate-100 flex items-center gap-3">
        <span class="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-900">${svgIcono('camion', 16)}</span>
        <div class="min-w-0 flex-1 leading-tight">
          <div class="text-sm font-medium text-slate-900 truncate">${escaparHtml(v.marca || '')} ${escaparHtml(v.modelo || '')}</div>
          <div class="text-[11px] text-slate-500">${v.tipo_combustible === 'GNV' ? 'GNV' : 'Diésel'} · ${parseFloat(v.capacidad_peso_kg).toFixed(0)} kg</div>
        </div>
      </div>
    </div>`;
}

/** Centra el mapa en una parada y abre su etiqueta */
function enfocarParada(id) {
  const marcador = marcadoresParada.get(id);
  if (!marcador) return;
  mapaRutas.flyTo(marcador.getLatLng(), Math.max(mapaRutas.getZoom(), 16), { duration: 0.6 });
  marcador.openPopup();
}

/** Obtiene el trazado por calles desde OSRM (con caché); si falla, usa líneas rectas */
async function trazadoRuta(puntos) {
  const clave = puntos.map(p => p.join(',')).join(';');
  if (cacheTrazos.has(clave)) return cacheTrazos.get(clave);
  let trazo = puntos;
  try {
    const coords = puntos.map(([lat, lon]) => `${lon},${lat}`).join(';');
    const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`);
    const data = await res.json();
    if (data.routes && data.routes.length > 0) trazo = data.routes[0].geometry.coordinates.map(([lon, lat]) => [lat, lon]);
  } catch (e) {
    console.warn('OSRM no disponible, se usan líneas rectas');
  }
  cacheTrazos.set(clave, trazo);
  return trazo;
}

/**
 * Dibuja solo la ruta seleccionada: almacén → paradas visibles (según filtros) → almacén.
 * Sin ruta seleccionada el mapa queda vacío con una indicación.
 */
function dibujarRutaSeleccionada() {
  capaRutas.clearLayers();
  marcadoresParada.clear();
  const tarjeta = document.getElementById('tarjeta-ruta');
  const { rutas, almacen } = planRutas;
  const base = [almacen.lat, almacen.lon];

  if (rutas.length === 0 || rutaSeleccionada === null) {
    if (rutas.length === 0) {
      tarjeta.classList.add('hidden');
      return;
    }
    tarjeta.innerHTML = `
      <div class="flex items-center gap-3 text-sm text-slate-600">
        <span class="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-900">${svgIcono('mapa', 16)}</span>
        Seleccione una ruta de la lista para ver su trazado en el mapa.
      </div>`;
    tarjeta.classList.remove('hidden');
    return;
  }

  const ruta = rutas[rutaSeleccionada];
  const color = colorRuta(rutaSeleccionada);
  const paradas = paradasVisibles(ruta);
  const puntos = [base, ...paradas.map(p => [parseFloat(p.lat), parseFloat(p.lon)]), base];

  // Primero líneas rectas para que el mapa responda al instante; luego el trazado por calles
  const linea = L.polyline(puntos, { color, weight: 4, opacity: 0.95, lineCap: 'round', dashArray: '2, 8' }).addTo(capaRutas);
  const seleccion = rutaSeleccionada;
  const filtroAlDibujar = JSON.stringify(filtrosRuta);
  trazadoRuta(puntos).then(trazo => {
    if (seleccion !== rutaSeleccionada || filtroAlDibujar !== JSON.stringify(filtrosRuta) || !capaRutas.hasLayer(linea)) return;
    linea.setLatLngs(trazo);
    linea.setStyle({ dashArray: null });
  });

  L.marker(base, { icon: marcadorCircular('almacen', MARCA.navy, 36) })
    .addTo(capaRutas)
    .bindPopup('<div style="font-weight:500">Almacén Central DistriRápido</div><div style="opacity:.75">Salida y retorno de la flota</div>', OPCIONES_POPUP);

  paradas.forEach(p => {
    const icono = L.divIcon({
      className: '',
      html: `<div style="background:${color};color:#fff;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:500;border:3px solid #fff;box-shadow:0 3px 8px rgba(36,46,66,.3)">${p.numero}</div>`,
      iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -14],
    });
    const m = L.marker([parseFloat(p.lat), parseFloat(p.lon)], { icon: icono }).addTo(capaRutas);
    m.bindPopup(`<div style="font-weight:500">${p.numero}. ${escaparHtml(p.direccion)}, ${escaparHtml(p.distrito)}</div><div style="opacity:.75">${escaparHtml(p.cliente)} · ${p.peso_kg} kg</div>`, OPCIONES_POPUP);
    marcadoresParada.set(p.id, m);
  });

  // El contenedor puede haber cambiado de tamaño (módulo recién mostrado o menú desplegado)
  mapaRutas.invalidateSize();
  mapaRutas.fitBounds(linea.getBounds(), { paddingTopLeft: [40, 40], paddingBottomRight: [40, 200], maxZoom: 16 });

  const ultima = paradas[paradas.length - 1];
  const cargaVisible = paradas.reduce((acc, p) => acc + parseFloat(p.peso_kg), 0);
  const filtrado = hayFiltroRuta();
  const dato = (etiqueta, valor) => `
    <div class="min-w-0"><div class="text-[11px] text-slate-500">${etiqueta}</div><div class="text-xs font-medium text-slate-900 truncate">${valor}</div></div>`;
  tarjeta.innerHTML = `
    <div class="flex items-start justify-between gap-3">
      <h3 class="text-xl font-medium text-slate-900">Ruta ${rutaSeleccionada + 1} · ${escaparHtml(ruta.vehiculo.placa)}</h3>
      <span class="pastilla ${filtrado ? 'pastilla-naranja' : 'pastilla-celeste'}">${filtrado ? 'Filtrada' : 'Planificada'}</span>
    </div>
    <div class="mt-3 grid grid-cols-2 sm:grid-cols-6 gap-3">
      ${dato('Desde', 'Almacén Central')}
      ${dato('Hasta', escaparHtml(ultima.distrito))}
      ${dato('Paradas', filtrado ? `${paradas.length} de ${ruta.paradas.length}` : ruta.paradas.length)}
      ${dato('Carga', `${Math.round(cargaVisible * 10) / 10} kg`)}
      ${dato('Distancia ruta', `${ruta.distancia_estimada_km} km`)}
      ${dato('Tiempo est.', formatoMinutos(ruta.tiempo_estimado_min))}
    </div>`;
  tarjeta.classList.remove('hidden');
}

// -------------------------------------------------------------
// MI PERFIL (US-016)
// -------------------------------------------------------------
async function cargarPerfil() {
  const sesion = obtenerSesion();
  pintarPerfil({ nombre_completo: sesion.usuario.nombre, email: sesion.usuario.email, rol: sesion.usuario.rol });
  ocultarMensajePerfil();

  try {
    const res = await apiFetch(`${API_BASE}/perfil`);
    const json = await res.json();
    if (json.ok) pintarPerfil(json.data);
  } catch (err) {
    // Se mantienen los datos de la sesión
  }
}

function pintarPerfil(perfil) {
  const iniciales = (perfil.nombre_completo || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('');
  document.getElementById('perfil-iniciales').textContent = iniciales;
  document.getElementById('perfil-nombre').textContent = perfil.nombre_completo || '';
  document.getElementById('perfil-email').textContent = perfil.email || '';
  const rol = document.getElementById('perfil-rol');
  rol.textContent = perfil.rol === 'ADMIN' ? 'Admin' : 'Usuario';
  rol.className = `pastilla mt-3 ${perfil.rol === 'ADMIN' ? 'pastilla-navy' : 'pastilla-celeste'}`;
  document.getElementById('p-nombre').value = perfil.nombre_completo || '';
  document.getElementById('p-email').value = perfil.email || '';
}

function mensajePerfil(texto, tipo) {
  const el = document.getElementById('perfil-mensaje');
  el.textContent = texto;
  el.className = `p-3 rounded-xl text-xs font-medium ${tipo === 'ok' ? 'bg-sky-50 text-sky-800' : 'bg-red-50 text-red-700'}`;
}
function ocultarMensajePerfil() {
  document.getElementById('perfil-mensaje').classList.add('hidden');
}

async function guardarPerfil(e) {
  e.preventDefault();
  const sesion = obtenerSesion();
  const nombre = document.getElementById('p-nombre').value.trim();
  const email = document.getElementById('p-email').value.trim();
  const actual = document.getElementById('p-password-actual').value;
  const nueva = document.getElementById('p-password-nueva').value;
  const confirmar = document.getElementById('p-password-confirmar').value;

  if (nueva && nueva !== confirmar) return mensajePerfil('La nueva contraseña y su confirmación no coinciden.', 'error');

  // Solo se envían los campos que cambiaron
  const cambios = {};
  if (nombre !== sesion.usuario.nombre) cambios.nombre_completo = nombre;
  if (email.toLowerCase() !== (sesion.usuario.email || '').toLowerCase()) cambios.email = email;
  if (nueva) cambios.password_nueva = nueva;
  if (actual) cambios.password_actual = actual;
  if (!cambios.nombre_completo && !cambios.email && !cambios.password_nueva) return mensajePerfil('No hay cambios que guardar.', 'error');

  const btn = document.getElementById('btn-guardar-perfil');
  btn.disabled = true;
  try {
    const res = await apiFetch(`${API_BASE}/perfil`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cambios),
    });
    const json = await res.json();
    if (!json.ok) {
      const detalle = json.detalles ? ` ${json.detalles.map(d => d.mensaje).join(' ')}` : '';
      return mensajePerfil(`${json.error}.${detalle}`, 'error');
    }
    // El token nuevo lleva el nombre y correo actualizados
    guardarSesion(json.data);
    aplicarPermisosDeRol(json.data.usuario);
    ['p-password-actual', 'p-password-nueva', 'p-password-confirmar'].forEach(id => { document.getElementById(id).value = ''; });
    pintarPerfil({ nombre_completo: json.data.usuario.nombre, email: json.data.usuario.email, rol: json.data.usuario.rol });
    mensajePerfil('Perfil actualizado.', 'ok');
  } catch (err) {
    mensajePerfil('No se pudo conectar con el servidor.', 'error');
  } finally {
    btn.disabled = false;
  }
}
