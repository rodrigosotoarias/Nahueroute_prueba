-- =============================================
-- FUNCIONES DE AYUDA PARA INSERTAR DATOS EN UTM
-- =============================================
-- Ejecuta este script una sola vez en el SQL Editor de Supabase
-- para crear las funciones. Luego podrás usarlas siempre.

-- 1. Función para agregar Camping usando UTM
--    Por defecto usa Zona 19S (EPSG:32719) que cubre Bariloche/Patagonia Norte
--    Uso: SELECT add_camping_utm('Nombre', 250000, 5400000);
CREATE OR REPLACE FUNCTION add_camping_utm(
    _name text,
    _easting float,
    _northing float,
    _srid int DEFAULT 32719 -- 32719 es WGS84 / UTM zone 19S (Argentina Ote)
)
RETURNS void AS $$
BEGIN
    INSERT INTO campings (name, geom)
    VALUES (
        _name,
        ST_Transform(ST_SetSRID(ST_MakePoint(_easting, _northing), _srid), 4326)
    );
END;
$$ LANGUAGE plpgsql;

-- 2. Función para agregar Ruta usando lista de textos UTM
--    Recibe un texto con pares "Este Norte, Este Norte"
--    Uso: SELECT add_route_utm('Ruta X', 'easy', '250000 5400000, 250100 5400100');
CREATE OR REPLACE FUNCTION add_route_utm(
    _name text,
    _difficulty text,
    _coords_text text, -- Formato: "X Y, X Y, X Y" (separado por comas)
    _srid int DEFAULT 32719
)
RETURNS void AS $$
BEGIN
    INSERT INTO routes (name, difficulty, geom)
    VALUES (
        _name,
        _difficulty,
        ST_Transform(
            ST_GeomFromText('LINESTRING(' || _coords_text || ')', _srid),
            4326
        )
    );
END;
$$ LANGUAGE plpgsql;

-- Ejemplo de uso (está comentado para que no se ejecute al crear la función):
-- SELECT add_camping_utm('Camping UTM Test', 270500, 5450000);
-- SELECT add_route_utm('Sendero UTM', 'medium', '270500 5450000, 270600 5450100, 270700 5450200');
