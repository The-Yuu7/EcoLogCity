import { test, expect } from '@playwright/test';

test.describe('Autenticación y Control de Acceso RBAC (US-007, US-009, US-014)', () => {

  test('TC-AUTH-01: Redirección automática a login.html al acceder a index.html sin sesión', async ({ page }) => {
    await page.goto('/index.html');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/index.html');
    await expect(page).toHaveURL(/.*login\.html/);
    await expect(page.locator('#form-login')).toBeVisible();
  });

  test('TC-AUTH-02: Rechazo de credenciales inválidas y visualización de mensaje de error accesible', async ({ page }) => {
    await page.goto('/login.html');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/login.html');

    await page.fill('#email', 'invalido@ecologcity.pe');
    await page.fill('#password', 'ClaveErronea123!');
    await page.click('#btn-login');

    const alertError = page.locator('#login-error');
    await expect(alertError).toBeVisible({ timeout: 5000 });
    await expect(alertError).not.toBeEmpty();
  });

  test('TC-AUTH-03: Inicio de sesión exitoso como ADMIN y habilitación de módulos exclusivos', async ({ page }) => {
    await page.goto('/login.html');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/login.html');

    await page.fill('#email', 'admin@ecologcity.pe');
    await page.fill('#password', 'Admin2026!');
    await page.click('#btn-login');

    // Redirección exitosa a index.html
    await page.waitForURL(/.*index\.html/, { timeout: 8000 });
    await expect(page.locator('#sesion-nombre')).toBeVisible();
    await expect(page.locator('#sesion-rol')).toHaveText(/ADMIN/i);

    // Módulos de administración deben ser visibles
    await expect(page.locator('[data-modulo="dashboard"]')).toBeVisible();
    await expect(page.locator('[data-modulo="rutas"]')).toBeVisible();
    await expect(page.locator('[data-modulo="usuarios"]')).toBeVisible();
  });

  test('TC-AUTH-04: Inicio de sesión como USUARIO estándar y restricción de módulos (RBAC)', async ({ page }) => {
    await page.goto('/login.html');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/login.html');

    await page.fill('#email', 'usuario@ecologcity.pe');
    await page.fill('#password', 'Usuario2026!');
    await page.click('#btn-login');

    await page.waitForURL(/.*index\.html/, { timeout: 8000 });
    await expect(page.locator('#sesion-rol')).toHaveText(/USUARIO/i);

    // Módulos exclusivos de ADMIN deben permanecer ocultos para USUARIO
    await expect(page.locator('[data-modulo="dashboard"]')).toBeHidden();
    await expect(page.locator('[data-modulo="rutas"]')).toBeHidden();
    await expect(page.locator('[data-modulo="usuarios"]')).toBeHidden();

    // Módulos permitidos deben estar visibles
    await expect(page.locator('[data-modulo="pedidos"]')).toBeVisible();
    await expect(page.locator('[data-modulo="flota"]')).toBeVisible();
  });

  test('TC-AUTH-05: Cierre de sesión seguro y eliminación de credenciales en almacenamiento local', async ({ page }) => {
    await page.goto('/login.html');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/login.html');

    await page.fill('#email', 'admin@ecologcity.pe');
    await page.fill('#password', 'Admin2026!');
    await page.click('#btn-login');
    await page.waitForURL(/.*index\.html/, { timeout: 8000 });

    // Cerrar sesión
    await page.click('#btn-cerrar-sesion');
    await page.waitForURL(/.*login\.html/, { timeout: 8000 });

    // Verificar que localStorage se haya limpiado
    const sesionEnStorage = await page.evaluate(() => localStorage.getItem('ecologcity_sesion'));
    expect(sesionEnStorage).toBeNull();
  });

  test('TC-AUTH-06: Inicio de sesión como CONDUCTOR con vistas operativas y sin creación/eliminación (RBAC)', async ({ page }) => {
    await page.goto('/login.html');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/login.html');

    await page.fill('#email', 'conductor@ecologcity.pe');
    await page.fill('#password', 'Conductor2026!');
    await page.click('#btn-login');

    await page.waitForURL(/.*index\.html/, { timeout: 8000 });
    await expect(page.locator('#sesion-rol')).toHaveText(/Conductor/i);

    await expect(page.locator('[data-modulo="pedidos"]')).toBeVisible();
    await expect(page.locator('[data-modulo="rutas"]')).toBeVisible();
    await expect(page.locator('[data-modulo="flota"]')).toBeVisible();

    await expect(page.locator('#panel-crear-pedido')).toBeHidden();
    await expect(page.locator('[data-modulo="dashboard"]')).toBeHidden();
    await expect(page.locator('[data-modulo="usuarios"]')).toBeHidden();
    await expect(page.locator('[data-modulo="auditoria"]')).toBeHidden();
  });

  test('TC-AUTH-07: Inicio de sesión como AUDITOR en modo solo lectura (RBAC)', async ({ page }) => {
    await page.goto('/login.html');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/login.html');

    await page.fill('#email', 'auditor@ecologcity.pe');
    await page.fill('#password', 'Auditor2026!');
    await page.click('#btn-login');

    await page.waitForURL(/.*index\.html/, { timeout: 8000 });
    await expect(page.locator('#sesion-rol')).toHaveText(/Auditor/i);

    await expect(page.locator('[data-modulo="dashboard"]')).toBeVisible();
    await expect(page.locator('[data-modulo="pedidos"]')).toBeVisible();
    await expect(page.locator('[data-modulo="rutas"]')).toBeVisible();
    await expect(page.locator('[data-modulo="flota"]')).toBeVisible();
    await expect(page.locator('[data-modulo="auditoria"]')).toBeVisible();

    await expect(page.locator('[data-modulo="usuarios"]')).toBeHidden();
    await expect(page.locator('#panel-crear-pedido')).toBeHidden();
    await expect(page.locator('#form-vehiculo')).toBeHidden();
  });

  test('TC-AUTH-08: Modal de edición de usuario con matriz CRUD sin sobreposición en pantalla', async ({ page }) => {
    await page.goto('/login.html');
    await page.evaluate(() => localStorage.clear());
    await page.goto('/login.html');

    await page.fill('#email', 'admin@ecologcity.pe');
    await page.fill('#password', 'Admin2026!');
    await page.click('#btn-login');
    await page.waitForURL(/.*index\.html/, { timeout: 8000 });

    await page.click('[data-modulo="usuarios"]');
    await expect(page.locator('#modulo-usuarios')).toBeVisible();
    await expect(page.locator('#usuarios-tbody tr').first()).toBeVisible({ timeout: 6000 });

    // Abrir modal de edición del usuario operador (USUARIO) con botón Editar
    const filaOperador = page.locator('#usuarios-tbody tr', { hasText: 'usuario@ecologcity.pe' });
    await filaOperador.locator('button:has-text("Editar")').click();
    const modal = page.locator('#modal-editar-usuario');
    const card = page.locator('#form-editar-usuario');
    await expect(modal).toBeVisible();
    await expect(page.locator('#eu-permisos-tbody tr')).toHaveCount(8);
    await expect(page.locator('#eu-permisos-tbody input[type="checkbox"]').first()).toBeVisible();

    // Verificar que es un modal flotante centrado en el viewport y no sobrepuesto con el menú lateral
    const posicion = await modal.evaluate(el => getComputedStyle(el).position);
    expect(posicion).toBe('fixed');

    const viewport = page.viewportSize()!;
    const boxSidebar = await page.locator('#menu-lateral').boundingBox();
    const boxCard = await card.boundingBox();
    expect(boxSidebar).not.toBeNull();
    expect(boxCard).not.toBeNull();
    if (boxSidebar && boxCard) {
      expect(boxCard.x).toBeGreaterThanOrEqual(boxSidebar.x + boxSidebar.width - 1);
      const centroCardX = boxCard.x + boxCard.width / 2;
      expect(Math.abs(centroCardX - viewport.width / 2)).toBeLessThan(60);
    }

    await page.click('#btn-cancelar-modal-usuario');
    await expect(modal).toBeHidden();
  });

});
