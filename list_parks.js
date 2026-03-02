import fs from 'fs';
import * as shapefile from 'shapefile';
import * as turf from '@turf/turf';

async function listParks() {
    console.log('Reading local shapefile: src/data/Areas_protegidas.shp');
    try {
        const source = await shapefile.open('src/data/Areas_protegidas.shp', 'src/data/Areas_protegidas.dbf', { encoding: 'latin1' });

        let count = 0;
        while (true) {
            const result = await source.read();
            if (result.done) break;

            const feature = result.value;
            const props = feature.properties;
            console.log(`Available Keys: ${Object.keys(props).join(', ')}`);
            console.log(JSON.stringify(props, null, 2));
            count++;
            if (count > 2) break; // just print first 2
        }

    } catch (e) {
        console.error('Error processing shapefile:', e);
    }
}

listParks();
