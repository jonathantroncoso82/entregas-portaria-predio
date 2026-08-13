-- Nava Flow Database Initialization
-- PostgreSQL 15

CREATE SCHEMA IF NOT EXISTS public;

-- Initial schema placeholder
CREATE TABLE IF NOT EXISTS public.schema_version (
  id SERIAL PRIMARY KEY,
  version VARCHAR(50) NOT NULL,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO public.schema_version (version) VALUES ('1.0.0');
