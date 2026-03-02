-- =============================================
-- CREATE PROTECTED AREAS TABLE
-- =============================================

-- Create the table based on shapefile attributes
CREATE TABLE IF NOT EXISTS protected_areas (
    id BIGSERIAL PRIMARY KEY,
    objectid INTEGER,
    st_area_sh NUMERIC,
    st_length_ NUMERIC,
    nombre TEXT,
    tipo_snasp TEXT,
    region TEXT,
    cod_region INTEGER,
    geom GEOMETRY(Geometry, 4326), -- Supports Polygons/MultiPolygons
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for spatial queries
CREATE INDEX IF NOT EXISTS protected_areas_geom_idx ON protected_areas USING GIST (geom);

-- Verification:
-- SELECT * FROM protected_areas;
