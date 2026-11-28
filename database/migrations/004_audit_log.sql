-- ==============================================================================
-- EcoLogCity - Script de Migración 004: Pista de Auditoría Inmutable (US-011)
-- ==============================================================================
-- Almacena eventos críticos de autenticación, flota vehicular, pedidos y usuarios
-- sin exponer contraseñas ni tokens JWT (OWASP A09).
-- ==============================================================================

CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id VARCHAR(100),
    usuario_email VARCHAR(150),
    evento VARCHAR(80) NOT NULL,
    recurso VARCHAR(60) NOT NULL,
    recurso_id VARCHAR(100),
    resultado VARCHAR(20) NOT NULL CHECK (resultado IN ('EXITO', 'FALLO', 'BLOQUEADO')),
    ip_origen VARCHAR(64),
    detalles JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
);

CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON audit_log (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_usuario ON audit_log (usuario_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_evento ON audit_log (evento, created_at DESC);

-- Persistencia append-only: impide alterar o eliminar registros históricos de auditoría
CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Los registros de audit_log son inmutables y no pueden modificarse ni eliminarse';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_audit_log_inmutable ON audit_log;
CREATE TRIGGER trg_audit_log_inmutable
    BEFORE UPDATE OR DELETE ON audit_log
    FOR EACH ROW
    EXECUTE FUNCTION prevent_audit_log_mutation();
