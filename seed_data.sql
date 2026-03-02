-- =============================================
-- SCRIPT DE DATOS DE EJEMPLO (PATAGONIA)
-- =============================================

-- Asegúrate de que las tablas existen (campings, routes)
-- y que tienen la columna 'geom' con SRID 4326.

-- 1. Insertar Campings (Puntos)
-- ---------------------------------------------
INSERT INTO campings (name, rating, amenities, geom)
VALUES 
  (
    'Camping Los Baqueanos',
    4.5,
    '{"wifi": false, "shower": true, "water": true, "electricity": false}'::jsonb,
    ST_SetSRID(ST_MakePoint(-71.5036, -41.3817), 4326) -- Lago Gutiérrez
  ),
  (
    'Camping Petunia',
    4.2,
    '{"wifi": true, "shower": true, "water": true, "electricity": true}'::jsonb,
    ST_SetSRID(ST_MakePoint(-71.4175, -41.1147), 4326) -- Cerca de Bariloche
  ),
  (
    'Camping Agreste Lago Roca',
    4.8,
    '{"wifi": false, "shower": false, "water": true, "electricity": false}'::jsonb,
    ST_SetSRID(ST_MakePoint(-72.7667, -50.5333), 4326) -- Glaciares
  ),
  (
    'Camping La Querencia',
    4.0,
    '{"wifi": true, "shower": true, "water": true, "electricity": true}'::jsonb,
    ST_SetSRID(ST_MakePoint(-71.5583, -41.1333), 4326) -- Lago Mascardi
  );

-- 2. Insertar Rutas (Líneas / LineString)
-- ---------------------------------------------
-- Ruta 1: Sendero al Refugio Frey (Aprox)
INSERT INTO routes (name, difficulty, geom)
VALUES (
  'Sendero Refugio Frey',
  'medium',
  ST_GeomFromText(
    'LINESTRING(
      -71.4933 -41.1783,
      -71.4950 -41.1850,
      -71.5000 -41.1900,
      -71.5050 -41.1950,
      -71.5120 -41.2000,
      -71.5200 -41.2050
    )', 
    4326
  )
);

-- Ruta 2: Circuito Chico (Tramo Panorámico)
INSERT INTO routes (name, difficulty, geom)
VALUES (
  'Mirador Circuito Chico',
  'easy',
  ST_GeomFromText(
    'LINESTRING(
      -71.5600 -41.0600,
      -71.5650 -41.0580,
      -71.5700 -41.0550,
      -71.5750 -41.0530
    )', 
    4326
  )
);

-- Ruta 3: Trekking Glaciar Perito Moreno (Pasarelas)
INSERT INTO routes (name, difficulty, geom)
VALUES (
  'Pasarelas Perito Moreno',
  'easy',
  ST_GeomFromText(
    'LINESTRING(
      -73.0400 -50.4700,
      -73.0380 -50.4680,
      -73.0360 -50.4660,
      -73.0340 -50.4640
    )', 
    4326
  )
);

-- Ruta 4: Ascenso al Cerro Tronador (Tramo difícil)
INSERT INTO routes (name, difficulty, geom)
VALUES (
  'Ascenso Tronador',
  'expert',
  ST_GeomFromText(
    'LINESTRING(
      -71.8000 -41.1600,
      -71.8100 -41.1650,
      -71.8200 -41.1700,
      -71.8300 -41.1750,
      -71.8400 -41.1800
    )', 
    4326
  )
);
