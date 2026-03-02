# Guía de Gestión de Datos Geoespaciales (Supabase + PostGIS)

Esta aplicación utiliza **PostGIS** para almacenar la ubicación de los campings y las rutas. Aquí tienes cómo insertar los datos correctamente.

## 1. Herramienta Recomendada: GeoJSON.io
Para dibujar las formas y obtener las coordenadas fácilmente, usa [geojson.io](https://geojson.io/).
1. Dibuja un **Marcador (Point)** para un Camping.
2. Dibuja una **Línea (LineString)** para una Ruta.
3. Copia el JSON que aparece a la derecha.

---

## 2. Insertar Campings (Puntos)
Los campings se guardan como `POINT(longitud latitud)`.

**Ejemplo SQL:**
```sql
INSERT INTO campings (name, description, rating, amenities, geom)
VALUES (
  'Camping Lago Escondido',
  'Un hermoso lugar junto al lago con vistas increíbles.',
  4.8,
  '{"wifi": false, "shower": true, "water": true}'::jsonb,
  ST_SetSRID(ST_MakePoint(-71.542968, -41.145570), 4326) -- Longitud, Latitud
);
```

**Explicación:**
- `ST_MakePoint(longitud, latitud)`: Crea el punto.
- `ST_SetSRID(..., 4326)`: Establece el sistema de coordenadas (GPS estándar).

---

## 3. Insertar Rutas (Líneas)
Las rutas se guardan como `LINESTRING(lon1 lat1, lon2 lat2, ...)`.

**Ejemplo SQL:**
```sql
INSERT INTO routes (name, description, difficulty, duration_hours, geom)
VALUES (
  'Sendero al Mirador',
  'Caminata de dificultad media con vistas panorámicas.',
  'medium',
  2.5,
  ST_GeomFromText(
    'LINESTRING(-71.542 -41.145, -71.540 -41.148, -71.538 -41.150)', 
    4326
  )
);
```

**Cómo obtener el LINESTRING desde GeoJSON.io:**
1. Dibuja la línea.
2. Mira el JSON a la derecha en `geometry: { coordinates: [...] }`.
3. Copia las coordenadas y pégalas en el formato `lon lat, lon lat, ...`.
   *(Nota: No uses comas entre lon y lat, solo entre pares de coordenadas).*

---

## 4. Verificar Datos
Para ver tus datos en el mapa de Supabase (si usas la extensión PostGIS en el SQL Editor):
```sql
SELECT name, ST_AsText(geom) FROM campings;
SELECT name, ST_AsText(geom) FROM routes;
```

---

## 5. Insertar Datos usando COORDENADAS UTM
Si tienes coordenadas planas (ej: `X=260000`, `Y=5440000`), no necesitas convertirlas manualmente. Hemos creado funciones de ayuda.

Primero, corre el script `utm_support.sql` una vez.

### Insertar Camping (UTM)
```sql
-- Parámetros: Nombre, Este (X), Norte (Y)
-- (Automáticamente asume Zona 19S - Bariloche/Patagonia)
SELECT add_camping_utm('Refugio El Retorno', 265400, 5432100);
```

### Insertar Ruta (Listado de Puntos UTM)
Copia tu lista de puntos de Excel/Bloc de notas. Formato: `X Y, X Y, X Y`.
```sql
SELECT add_route_utm(
  'Sendero Laguna Negra', 
  'hard', 
  '265400 5432100, 265500 5432200, 265600 5432300'
);
```
*(Nota: Asegúrate de que los pares estén separados por comas y los números por espacios).*

