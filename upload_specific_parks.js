import fs from 'fs';
import * as shapefile from 'shapefile';
import * as turf from '@turf/turf';
import { createClient } from '@supabase/supabase-js';

const url = 'https://tcmrzizdwddpzornccxh.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRjbXJ6aXpkd2RkcHpvcm5jY3hoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA5OTQxNDgsImV4cCI6MjA4NjU3MDE0OH0.BmMOLGxjpXHOauBAUE2C-qXPdph2V4V6gGnq9gb9Nhk';
const supabase = createClient(url, key);

const PARKS_TO_ADD = [
    'Lauca',
    'Radal Siete Tazas',
    'Laguna del Laja',
    'Villarrica',
    'Conguillío'
];

// Helper to check if a name matches any of our targets
function matchesTarget(nombre) {
    if (!nombre) return false;
    const nLower = nombre.toLowerCase();

    // special handling for special chars like Conguillío if encoded differently
    const normalized = nLower.normalize('NFD').replace(/[\u0300-\u036f]/g, "");

    return PARKS_TO_ADD.some(target => {
        const tLower = target.toLowerCase();
        const tNorm = tLower.normalize('NFD').replace(/[\u0300-\u036f]/g, "");
        return normalized.includes(tNorm);
    });
}

function convertToWKT(geom) {
    if (geom.type === 'Polygon') {
        const p = turf.polygon(geom.coordinates);
        // Supabase needs PostGIS syntax, we can use the helper from turf, but simple string build is fine
    }
    return null;
}

async function uploadParks() {
    console.log('Reading local shapefile: src/data/Areas_protegidas.shp');

    const foundParks = [];

    try {
        const source = await shapefile.open('src/data/Areas_protegidas.shp', 'src/data/Areas_protegidas.dbf', { encoding: 'latin1' });

        while (true) {
            const result = await source.read();
            if (result.done) break;

            const feature = result.value;
            const props = feature.properties;
            const nombre = props.Nombre || props.NOMBRE || props.nombre;

            if (matchesTarget(nombre)) {
                // Convert GeoJSON to WKT for PostGIS insertion
                // Alternatively, Supabase PostGIS can accept GeoJSON directly via special functions, 
                // but ST_GeomFromGeoJSON is best inside a SQL call. supabase-js allows inserting GeoJSON directly if the column is simple geometry or we wrap it.
                // The EASIEST way to insert GeoJSON via REST into a Geometry column in Supabase is just passing the GeoJSON object directly 
                // (PostgREST handles GeoJSON -> Geometry conversion automatically).

                const record = {
                    objectid: props.objectid || 0,
                    st_area_sh: props.st_area_sh || 0,
                    st_length_: props.st_length_ || 0,
                    nombre: nombre,
                    tipo_snasp: props.Tipo_SNASP || 'Parque Nacional',
                    region: props.Region || '',
                    cod_region: props.Cod_Region || 0,
                    geom: feature.geometry
                };
                foundParks.push(record);
                console.log(`Matched park: ${nombre}`);
            }
        }

        console.log(`\nFound ${foundParks.length} target parks out of ${PARKS_TO_ADD.length} requested.`);

        if (foundParks.length > 0) {
            console.log('Inserting into Supabase...');
            const { error: insertErr } = await supabase.from('protected_areas').insert(foundParks);
            if (insertErr) {
                console.error('Error inserting:', insertErr);
            } else {
                console.log('✅ Successfully inserted specific parks.');
            }
        }

    } catch (e) {
        console.error('Error processing shapefile:', e);
    }
}

uploadParks();
