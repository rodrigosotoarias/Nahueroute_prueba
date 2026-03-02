import { createClient } from '@supabase/supabase-js';

const oldUrl = 'https://tcmrzizdwddpzornccxh.supabase.co';
const oldAnon = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRjbXJ6aXpkd2RkcHpvcm5jY3hoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA5OTQxNDgsImV4cCI6MjA4NjU3MDE0OH0.BmMOLGxjpXHOauBAUE2C-qXPdph2V4V6gGnq9gb9Nhk';

async function fetchSchema() {
    const fetchUrl = `${oldUrl}/rest/v1/?apikey=${oldAnon}`;
    const res = await fetch(fetchUrl);
    const json = await res.json();
    console.log(JSON.stringify(json.definitions, null, 2));
}

fetchSchema();
