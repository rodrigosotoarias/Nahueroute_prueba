import { createClient } from '@supabase/supabase-js';

const oldUrl = 'https://tcmrzizdwddpzornccxh.supabase.co';
const oldAnon = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRjbXJ6aXpkd2RkcHpvcm5jY3hoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA5OTQxNDgsImV4cCI6MjA4NjU3MDE0OH0.BmMOLGxjpXHOauBAUE2C-qXPdph2V4V6gGnq9gb9Nhk';
const newUrl = 'https://hahrhqakivjwveuknext.supabase.co';
const newAnon = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhhaHJocWFraXZqd3ZldWtuZXh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzMDIzMzIsImV4cCI6MjA4Nzg3ODMzMn0.hZBTC9o2XXMttoomWwfWWVd_WddYRMnqLsY7Nni5Gz0';

const oldClient = createClient(oldUrl, oldAnon, { auth: { persistSession: false } });
const newClient = createClient(newUrl, newAnon, { auth: { persistSession: false } });

async function migrate() {
    try {
        console.log('Testing connection to old DB...');
        const t0 = Date.now();
        const headers = {
            'apikey': oldAnon,
            'Authorization': `Bearer ${oldAnon}`
        };
        const res = await fetch(`${oldUrl}/rest/v1/campings?select=*&limit=1`, { headers });
        console.log(`Old DB connectivity check: ${res.status} in ${Date.now() - t0}ms`);

        console.log('Fetching campings from old DB...');
        const { data: campings, error: errC } = await oldClient.from('campings').select('*');
        if (errC) { console.error('Error fetching campings:', errC); return; }
        console.log(`Fetched ${campings.length} campings`);

        if (campings.length > 0) {
            console.log('Inserting into new DB...');
            const { error: insertC } = await newClient.from('campings').insert(campings);
            if (insertC) console.error('Error inserting campings:', insertC);
            else console.log('Successfully inserted campings');
        }

        console.log('Fetching routes...');
        const { data: routes, error: errR } = await oldClient.from('routes').select('*');
        if (errR) { console.error('Error fetching routes:', errR); }
        else {
            console.log(`Fetched ${routes.length} routes.`);
            if (routes.length > 0) {
                const { error: insertR } = await newClient.from('routes').insert(routes);
                if (insertR) console.error('Error inserting routes:', insertR);
                else console.log('Successfully inserted routes');
            }
        }

        console.log('Fetching protected_areas...');
        const { data: protectedAreas, error: errP } = await oldClient.from('protected_areas').select('*');
        if (errP) { console.error('Error fetching protected_areas:', errP); }
        else {
            console.log(`Fetched ${protectedAreas?.length || 0} protected_areas.`);
            if (protectedAreas && protectedAreas.length > 0) {
                const { error: insertP } = await newClient.from('protected_areas').insert(protectedAreas);
                if (insertP) console.error('Error inserting protected_areas:', insertP);
                else console.log('Successfully inserted protected_areas');
            }
        }
    } catch (e) {
        console.error('Migration failed with exception:', e);
    } finally {
        console.log('Done.');
        process.exit(0);
    }
}

migrate();
