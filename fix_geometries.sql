-- =============================================
-- SYNC GEOMETRIES (With Type Casting)
-- =============================================

-- Target: campings table
-- The error ST_MakePoint(text, text) means the columns are TEXT.
-- We cast them to NUMERIC to fix the calculation.

UPDATE campings 
SET geom = ST_SetSRID(ST_MakePoint("Longitud"::float8, "Latitud"::float8), 4326)
WHERE (geom IS NULL OR ST_IsEmpty(geom::geometry))
  AND "Latitud" IS NOT NULL 
  AND "Longitud" IS NOT NULL;

-- IMPORTANT: Copy this and run it in your Supabase SQL Editor.
