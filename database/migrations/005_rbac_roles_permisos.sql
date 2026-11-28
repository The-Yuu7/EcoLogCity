-- ==============================================================================
-- EcoLogCity - Script de Migración 005: Roles Granulares RBAC (US-007)
-- ==============================================================================
-- Amplía los roles permitidos a los 4 perfiles operativos del proyecto:
--   ADMIN     (Administrador Logístico - CRUD total)
--   USUARIO   (Operador / Despachador - CRUD pedidos propios, lectura flota)
--   CONDUCTOR (Chofer - lectura rutas/pedidos asignados y actualización de entrega)
--   AUDITOR   (Auditor Externo - solo lectura de dashboard, pedidos, flota, rutas y auditoría)
-- ==============================================================================

ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_rol_check;
ALTER TABLE usuarios ADD CONSTRAINT usuarios_rol_check
    CHECK (rol IN ('ADMIN', 'USUARIO', 'CONDUCTOR', 'AUDITOR'));

-- Cuentas semilla para los roles CONDUCTOR y AUDITOR (entorno de pruebas y demostración)
--   conductor@ecologcity.pe / Conductor2026!
--   auditor@ecologcity.pe   / Auditor2026!
INSERT INTO usuarios (id, nombre_completo, email, password_hash, rol) VALUES
    ('00000000-0000-4000-8000-000000000003', 'Carlos Mendoza (Conductor)', 'conductor@ecologcity.pe',
     '48040d57b5a77c24e1de524bb3d71b08:23b316ba18d1ed84ecbdf9fec21a4019a2bc70112f5414481ccefab0a9af4154ce2f0919a7ecd2abef6b04218e315c5f2b632b5dca6285523983a25acb11ba07',
     'CONDUCTOR'),
    ('00000000-0000-4000-8000-000000000004', 'Elena Quispe (Auditora Externa)', 'auditor@ecologcity.pe',
     '72df44afbb188a22c2ef93b5cbd97345:f8e96e6a5f06856629ad971a860bb9f8b3deab2d046a5445150191fdeec724cc0064a3636880e00c2c5713aa1636bf30ef6af44d2550ece884a0563dd49e7789',
     'AUDITOR')
ON CONFLICT (email) DO NOTHING;
