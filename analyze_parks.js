import fs from 'fs';
import * as shapefile from 'shapefile';
import * as turf from '@turf/turf';
import { createClient } from '@supabase/supabase-js';

const url = 'https://hahrhqakivjwveuknext.supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhhaHJocWFraXZqd3ZldWtuZXh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzMDIzMzIsImV4cCI6MjA4Nzg3ODMzMn0.hZBTC9o2XXMttoomWwfWWVd_WddYRMnqLsY7Nni5Gz0';
const supabase = createClient(url, key);

async function analyze() {
    console.log('Fetching routes from Supabase...');
    const { data: dbRoutes, error } = await supabase.from('routes').select('*');

    const turfRoutes = dbRoutes.map(r => ({
        id: r.id,
        name: r.name,
        geom: turf.lineString(r.geom.coordinates)
    }));

    console.log('Reading local shapefile: src/data/Areas_protegidas.shp');

    let totalParks = 0;
    let parksWithGeo = 0;

    try {
        const source = await shapefile.open('src/data/Areas_protegidas.shp', 'src/data/Areas_protegidas.dbf', { encoding: 'latin1' });

        while (true) {
            const result = await source.read();
            if (result.done) break;

            totalParks++;
            const feature = result.value;
            const props = feature.properties;
            const nombre = props.NOMBRE || props.nombre;

            let areaGeom;
            try {
                if (feature.geometry.type === 'Polygon') {
                    areaGeom = turf.polygon(feature.geometry.coordinates);
                    parksWithGeo++;
                } else if (feature.geometry.type === 'MultiPolygon') {
                    areaGeom = turf.multiPolygon(feature.geometry.coordinates);
                    parksWithGeo++;
                }
            } catch (e) { }

            // Let's just print the first 5 parks to see if we are reading correctly
            if (totalParks <= 5) {
                console.log(`Park ${totalParks}: ${nombre} - Type: ${feature.geometry.type}`);
                // Print a sample coordinate
                if (feature.geometry.coordinates && feature.geometry.coordinates.length > 0) {
                    const sample = feature.geometry.type === 'Polygon' ? feature.geometry.coordinates[0][0] : feature.geometry.coordinates[0][0][0];
                    console.log(`  Sample coord: ${sample}`);
                }
            }
        }

        console.log(`\nProcessed ${totalParks} parks from shapefile. ${parksWithGeo} had valid geometries.`);

    } catch (e) {
        console.error('Error processing shapefile:', e);
    }
}

analyze();
