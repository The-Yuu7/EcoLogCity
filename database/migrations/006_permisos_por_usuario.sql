-- ==============================================================================
-- EcoLogCity - Script de Migración 006: Permisos Granulares por Usuario (RBAC)
-- ==============================================================================
-- Permite asignar permisos CRUD personalizados por módulo a cada usuario
-- sobre los permisos predeterminados de su rol.
-- ==============================================================================

ALTER TABLE usuarios
    ADD COLUMN IF NOT EXISTS permisos_personalizados JSONB DEFAULT NULL;
