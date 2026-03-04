import { useEffect, useState, useRef, useMemo } from 'react';
import Map, { Marker, Source, Layer, type MapRef } from 'react-map-gl/maplibre';
import maplibregl from 'maplibre-gl';
import maplibreContour from 'maplibre-contour';
import useSupercluster from 'use-supercluster';
import { supabase } from '../supabaseClient';
import { type Camping, type Route } from '../types';
import { useGeolocation } from '../useGeolocation';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Tent, Crosshair, LogOut, Layers, Route as RouteIcon, Signal, ChevronDown, MapPin, Flag, Trees } from 'lucide-react';
import { CampingDetails } from './CampingDetails';
import { RouteDetails } from './RouteDetails';
import citiesData from '../data/cities.json';
import { ParksModal } from './ParksModal';
import { ParkDetails } from './ParkDetails';
import booleanIntersects from '@turf/boolean-intersects';

// ── Contour lines setup (module-level, runs once) ────────────────────────────
const { DemSource } = maplibreContour;
const demSource = new DemSource({
    url: 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',
    encoding: 'terrarium',
    maxzoom: 13,
    worker: true,
    cacheSize: 200,
});

// Register the custom protocols with MapLibre GL so the terrain style can use them
demSource.setupMaplibre(maplibregl);

// Contour tile URL: líneas cada 100m en todos los niveles de zoom relevantes
const CONTOUR_SOURCE_URL = demSource.contourProtocolUrl({
    // [minor interval, major interval] en metros por nivel de zoom
    thresholds: {
        9: [500, 2000],
        10: [200, 1000],
        11: [100, 500],
        12: [100, 500],
        13: [100, 500],
        14: [100, 500],
    },
    elevationKey: 'ele',
    levelKey: 'level',
    contourLayer: 'contours',
    overzoom: 1,
});
// ─────────────────────────────────────────────────────────────────────────────

const CHILE_REGIONS = [
    { name: 'Arica y Parinacota', fullName: 'Región de Arica y Parinacota', bbox: [[-70.377, -19.229], [-68.918, -17.498]], lat: -18.4746, lon: -70.2975, zoom: 7.5 },
    { name: 'Tarapacá', fullName: 'Región de Tarapacá', bbox: [[-70.285, -21.630], [-68.404, -18.936]], lat: -20.2133, lon: -70.1503, zoom: 7.5 },
    { name: 'Antofagasta', fullName: 'Región de Antofagasta', bbox: [[-70.736, -26.061], [-66.990, -20.934]], lat: -23.6509, lon: -70.3975, zoom: 6.5 },
    { name: 'Atacama', fullName: 'Región de Atacama', bbox: [[-71.517, -29.535], [-68.263, -25.287]], lat: -27.3668, lon: -70.3323, zoom: 6.5 },
    { name: 'Coquimbo', fullName: 'Región de Coquimbo', bbox: [[-71.715, -32.282], [-69.809, -29.037]], lat: -29.9533, lon: -71.2436, zoom: 7.5 },
    { name: 'Valparaíso', fullName: 'Región de Valparaíso', bbox: [[-72.228, -34.004], [-69.991, -32.030]], lat: -33.0472, lon: -71.6127, zoom: 8 },
    { name: 'Metropolitana', fullName: 'Región Metropolitana de Santiago', bbox: [[-71.714, -34.290], [-69.769, -32.923]], lat: -33.4489, lon: -70.6693, zoom: 9.5 },
    { name: "O'Higgins", fullName: "Región del Libertador Bernardo O'Higgins", bbox: [[-72.056, -35.005], [-70.009, -33.851]], lat: -34.1708, lon: -70.7444, zoom: 8.5 },
    { name: 'Maule', fullName: 'Región del Maule', bbox: [[-72.783, -36.542], [-70.316, -34.684]], lat: -35.4264, lon: -71.6554, zoom: 8.5 },
    { name: 'Ñuble', fullName: 'Región de Ñuble', bbox: [[-72.882, -37.197], [-71.007, -36.005]], lat: -36.6063, lon: -72.1022, zoom: 9 },
    { name: 'Biobío', fullName: 'Región del Bío-Bío', bbox: [[-73.949, -38.492], [-70.983, -36.445]], lat: -36.8201, lon: -73.0444, zoom: 8.5 },
    { name: 'La Araucanía', fullName: 'Región de La Araucanía', bbox: [[-73.517, -39.635], [-70.827, -37.590]], lat: -38.7359, lon: -72.5904, zoom: 8.5 },
    { name: 'Los Ríos', fullName: 'Región de Los Ríos', bbox: [[-73.723, -40.680], [-71.592, -39.288]], lat: -39.8196, lon: -73.2452, zoom: 9 },
    { name: 'Los Lagos', fullName: 'Región de Los Lagos', bbox: [[-74.828, -44.067], [-71.581, -40.236]], lat: -41.4693, lon: -72.9424, zoom: 7.5 },
    { name: 'Aysén', fullName: 'Región de Aysén del Gral.Ibañez del Campo', bbox: [[-75.644, -49.211], [-71.091, -43.641]], lat: -45.5712, lon: -72.0683, zoom: 6 },
    { name: 'Magallanes', fullName: 'Región de Magallanes y Antártica Chilena', bbox: [[-75.690, -55.979], [-66.419, -48.595]], lat: -53.1638, lon: -70.9171, zoom: 5 },
];

// Define map styles outside the component to prevent recreation on every render
const MAP_STYLES: Record<string, any> = {
    satellite: {
        version: 8,
        sources: {
            'raster-tiles': {
                type: 'raster',
                tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
                tileSize: 256,
                attribution: 'Esri World Imagery'
            }
        },
        layers: [{ id: 'satellite-layer', type: 'raster', source: 'raster-tiles', minzoom: 0, maxzoom: 22 }]
    },
    openmaptiles: {
        version: 8,
        sources: {
            'openmaptiles-tiles': {
                type: 'raster',
                tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
                tileSize: 256,
                attribution: '&copy; OpenStreetMap contributors'
            }
        },
        layers: [{ id: 'openmaptiles-layer', type: 'raster', source: 'openmaptiles-tiles', minzoom: 0, maxzoom: 19 }]
    },
    terrain: {
        version: 8,
        glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
        sources: {
            // CartoDB Light (más claro que Voyager): fondo casi blanco, estilo AllTrails
            'carto-light-nolabels': {
                type: 'raster',
                tiles: [
                    'https://a.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}.png',
                    'https://b.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}.png',
                    'https://c.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}.png'
                ],
                tileSize: 256,
                attribution: '&copy; <a href="https://carto.com">CARTO</a> &copy; OpenStreetMap contributors'
            },
            // DEM compartido (mismo que contornos, reutiliza el cache del worker)
            'terrain-dem-shared': {
                type: 'raster-dem',
                tiles: [demSource.sharedDemProtocolUrl],
                tileSize: 256,
                maxzoom: 13,
            },
            // Curvas de nivel vectoriales desde AWS DEM via maplibre-contour
            'contour-source': {
                type: 'vector',
                tiles: [CONTOUR_SOURCE_URL],
                minzoom: 9,
                maxzoom: 14,
            }
        },
        layers: [
            // Capa 1: base blanca/crema (AllTrails usa un fondo casi blanco)
            { id: 'terrain-base', type: 'raster', source: 'carto-light-nolabels', minzoom: 0, maxzoom: 22 },

            // Capa 2: hillshade suave — da profundidad sin dominar el mapa
            // AllTrails usa hillshade sutil con sombras calidas y baja exageracion
            {
                id: 'terrain-hillshade',
                type: 'hillshade',
                source: 'terrain-dem-shared',
                paint: {
                    'hillshade-illumination-direction': 315,
                    'hillshade-illumination-anchor': 'viewport',
                    'hillshade-exaggeration': 0.12,         // casi nulo — solo sugiere relieve
                    'hillshade-shadow-color': '#ede6dc',    // sombra casi blanca, muy cremosa
                    'hillshade-highlight-color': '#ffffff',
                    'hillshade-accent-color': '#f0ebe3',
                }
            },

            // Capa 3: curvas menores (cada 100m) — muy tenues, tono arena claro
            {
                id: 'contour-lines-minor',
                type: 'line',
                source: 'contour-source',
                'source-layer': 'contours',
                filter: ['all',
                    ['==', ['%', ['to-number', ['get', 'ele']], 100], 0],
                    ['==', ['get', 'level'], 0]
                ],
                minzoom: 11,
                paint: {
                    'line-color': '#d4bc96',     // crema muy claro
                    'line-width': 0.55,
                    'line-opacity': 0.4,
                }
            },

            // Capa 4: curvas maestras (cada 500m) — ligeramente más visibles
            {
                id: 'contour-lines-major',
                type: 'line',
                source: 'contour-source',
                'source-layer': 'contours',
                filter: ['==', ['get', 'level'], 1],
                minzoom: 9,
                paint: {
                    'line-color': '#b8986a',     // crema dorado suave
                    'line-width': 0.9,
                    'line-opacity': 0.55,
                }
            },

            // Capa 5: etiquetas de cota — solo en curvas maestras (cada 500m)
            // symbol-spacing alto para no aparecer seguido (AllTrails es muy discreto con las cotas)
            {
                id: 'contour-labels',
                type: 'symbol',
                source: 'contour-source',
                'source-layer': 'contours',
                filter: ['==', ['get', 'level'], 1],
                minzoom: 11,
                layout: {
                    'symbol-placement': 'line',
                    'text-field': ['concat', ['to-string', ['get', 'ele']], 'm'],
                    'text-font': ['Noto Sans Regular'],
                    'text-size': 9,
                    'text-max-angle': 30,
                    'symbol-spacing': 500,       // bastante separadas, poco clutter
                    'text-padding': 12,
                },
                paint: {
                    'text-color': '#b09060',             // crema dorado muy suave
                    'text-halo-color': 'rgba(255,253,250,0.95)',
                    'text-halo-width': 1.5,
                }
            }
        ]
    }
};


// Define constants outside component
const MAP_CONTAINER_STYLE = { width: '100%', height: '100%' };
const SIDEBAR_WIDTH = 350;
const TOTAL_LEFT_OFFSET = 390; // 350px width + 40px margin
// const RIGHT_OFFSET = 250; // Extra right padding to push the map center to the left
const MAP_SAFE_MARGIN = 40;

interface MapMainProps {
    onLogout: () => void;
}

export function MapMain({ onLogout }: MapMainProps) {
    const mapRef = useRef<MapRef>(null);
    const { latitude: userLat, longitude: userLon } = useGeolocation();

    const [viewState, setViewState] = useState({
        latitude: -51.0, // Default to Patagonia
        longitude: -73.0,
        zoom: 9
    });

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);

    const [campings, setCampings] = useState<Camping[]>([]);
    const [routes, setRoutes] = useState<Route[]>([]);
    const [selectedCamping, setSelectedCamping] = useState<Camping | null>(null);
    const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
    const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
    const [cursor, setCursor] = useState('auto');

    const [isParksModalOpen, setIsParksModalOpen] = useState(false);
    const [selectedParkForDetails, setSelectedParkForDetails] = useState<any>(null);
    const [isParkDetailsMinimized, setIsParkDetailsMinimized] = useState(false);
    const [protectedAreas, setProtectedAreas] = useState<any[]>([]);
    const [bounds, setBounds] = useState<[number, number, number, number] | null>(null);

    // Sidebar States
    const [showCampings, setShowCampings] = useState(true);
    const [showRoutes, setShowRoutes] = useState(true);
    const [basemapType, setBasemapType] = useState<'satellite' | 'openmaptiles' | 'terrain'>('openmaptiles');
    const [showBasemapMenu, setShowBasemapMenu] = useState(false);

    // Advanced Filters Selectors
    const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
    const [comunaFilter, setComunaFilter] = useState<string>('all');
    const [accesibilidadFilter, setAccesibilidadFilter] = useState<string>('all');
    const [banosFilter, setBanosFilter] = useState<string>('all');
    const [electricidadFilter, setElectricidadFilter] = useState<string>('all');
    const [distanciaFilter, setDistanciaFilter] = useState<string>('all');
    const [tiempoFilter, setTiempoFilter] = useState<string>('all');

    // UI Dropdown Management
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

    const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' && window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Persistence Padding for centering
    const mapPadding = useMemo(() => {
        if (!selectedCamping && !selectedRoute && !selectedParkForDetails) {
            return { left: 0, top: 0, right: 0, bottom: 0 };
        }
        if (isMobile) {
            return { left: 0, top: 0, right: 0, bottom: typeof window !== 'undefined' ? window.innerHeight * 0.45 : 400 };
        }
        return { left: TOTAL_LEFT_OFFSET, top: 0, right: 0, bottom: 0 };
    }, [selectedCamping, selectedRoute, selectedParkForDetails, isMobile]);

    // Initialize map with user location once available
    useEffect(() => {
        if (userLat && userLon) {
            setViewState(prev => ({
                ...prev,
                latitude: userLat,
                longitude: userLon,
                zoom: 12
            }));
        }
    }, [userLat, userLon]);

    useEffect(() => {
        // Initial fetch
        fetchData(viewState.latitude, viewState.longitude);
    }, []); // Only run once on mount, subsequent fetches handled by onMoveEnd

    async function fetchData(lat: number, lon: number) {
        // 1. Get Campings — radio 200km, merge acumulativo (no reemplaza los ya cargados)
        const { data: campingsData, error: campingsError } = await supabase
            .rpc('get_campings_nearby', {
                lat: lat,
                lon: lon,
                radius_meters: 200000 // 200km — cubre regiones enteras
            });

        if (campingsError) console.error('Error fetching campings:', campingsError);
        else if (campingsData) {
            setCampings(prev => {
                const existingIds = new Set(prev.map(c => c.id));
                const newOnes = campingsData.filter((c: Camping) => !existingIds.has(c.id));
                return newOnes.length > 0 ? [...prev, ...newOnes] : prev;
            });
        }

        // 2. Get Routes — radio 200km, merge acumulativo
        const { data: routesData, error: routesError } = await supabase
            .rpc('get_routes_nearby', {
                lat: lat,
                lon: lon,
                radius_meters: 200000
            });

        if (routesError) console.error('Error fetching routes:', routesError);
        else if (routesData) {
            setRoutes(prev => {
                const existingIds = new Set(prev.map(r => r.id));
                const newOnes = routesData.filter((r: Route) => !existingIds.has(r.id));
                return newOnes.length > 0 ? [...prev, ...newOnes] : prev;
            });
        }

        // 3. Get All Protected Areas from protected_areas
        const { data: areasData, error: areasError } = await supabase
            .from('protected_areas')
            .select('*')
            .in('tipo_snasp', ['Parque', 'Reserva', 'Monumento', 'Parque Nacional', 'Reserva Nacional', 'Monumento Natural']);

        if (areasError) console.error('Error fetching areas:', areasError);
        else setProtectedAreas(areasData || []);
    }

    const handleMoveEnd = (evt: any) => {
        setViewState(evt.viewState);
        const { latitude, longitude } = evt.viewState;
        fetchData(latitude, longitude);
    };

    const normalizeStr = (str: any) => typeof str === 'string' ? str.trim().toLowerCase() : '';

    const routesGeoJSON = useMemo(() => {
        const filteredRoutes = routes.filter(r => {
            if (selectedRoute && r.id === selectedRoute.id) return true;

            let match = true;

            if (showCampings && showRoutes) {
                if (comunaFilter !== 'all' && r.Comuna !== comunaFilter) match = false;

                if (accesibilidadFilter !== 'all') {
                    if (accesibilidadFilter === 'null_value') {
                        if (r.Accesibilidad !== null && r.Accesibilidad !== undefined && String(r.Accesibilidad).trim() !== '') match = false;
                    } else if (normalizeStr(r.Accesibilidad) !== normalizeStr(accesibilidadFilter)) match = false;
                }
            } else if (!showCampings && showRoutes) {
                if (difficultyFilter !== 'all') {
                    if (difficultyFilter === 'null_value') {
                        if (r.difficulty !== null && r.difficulty !== undefined && String(r.difficulty).trim() !== '') match = false;
                    } else if (normalizeStr(r.difficulty) !== normalizeStr(difficultyFilter)) match = false;
                }

                if (tiempoFilter !== 'all') {
                    if (tiempoFilter === 'null_value') {
                        if (r['Tiempo estimado'] !== null && r['Tiempo estimado'] !== undefined && String(r['Tiempo estimado']).trim() !== '') match = false;
                    } else if (normalizeStr(r['Tiempo estimado']) !== normalizeStr(tiempoFilter)) match = false;
                }

                if (distanciaFilter !== 'all') {
                    const dist = parseFloat(r.Distancia || '0');
                    if (distanciaFilter === '0-2' && dist > 2) match = false;
                    if (distanciaFilter === '2-5' && (dist <= 2 || dist > 5)) match = false;
                    if (distanciaFilter === '5+' && dist <= 5) match = false;
                }
            }
            return match;
        });

        return {
            type: 'FeatureCollection',
            features: filteredRoutes.map(r => {
                let inPark = false;
                if (selectedParkForDetails && selectedParkForDetails.geom && r.geom) {
                    try {
                        inPark = booleanIntersects(selectedParkForDetails.geom, r.geom);
                    } catch (e) {
                        // ignore turf errors for invalid geometries
                    }
                }

                return {
                    type: 'Feature',
                    geometry: r.geom,
                    properties: {
                        ...r,
                        isSelected: selectedRoute?.id === r.id,
                        inPark: inPark
                    }
                };
            })
        };
    }, [routes, selectedRoute, showCampings, showRoutes, comunaFilter, accesibilidadFilter, difficultyFilter, tiempoFilter, distanciaFilter, selectedParkForDetails]);

    // Puntos de rutas (midpoints) para clustering — mismo patrón que campings
    const routePoints = useMemo(() => {
        if (!showRoutes) return [];
        return (routesGeoJSON.features as any[]).flatMap(feature => {
            const coords = feature.geometry?.coordinates;
            if (!coords || coords.length === 0) return [];
            let midCoord: [number, number];
            if (feature.geometry.type === 'LineString') {
                midCoord = coords[Math.floor(coords.length / 2)];
            } else if (feature.geometry.type === 'MultiLineString') {
                const flat = (coords as [number, number][][]).flat();
                midCoord = flat[Math.floor(flat.length / 2)];
            } else {
                return [];
            }
            return [{
                type: 'Feature' as const,
                properties: {
                    cluster: false,
                    routeId: feature.properties.id,
                    route: feature.properties
                },
                geometry: {
                    type: 'Point' as const,
                    coordinates: midCoord
                }
            }];
        });
    }, [routesGeoJSON, showRoutes]);

    const filteredCampings = campings.filter(c => {
        // If it's the selected camping, always show it
        if (selectedCamping && c.id === selectedCamping.id) return true;

        let match = true;

        if (showCampings && showRoutes) {
            if (comunaFilter !== 'all' && c.Comuna !== comunaFilter) match = false;
            // The user requested Acceso from campings for the Accesibilidad filter (when both are shown)
            if (accesibilidadFilter !== 'all') {
                if (accesibilidadFilter === 'null_value') {
                    if (c.Acceso !== null && c.Acceso !== undefined && String(c.Acceso).trim() !== '') match = false;
                } else if (normalizeStr(c.Acceso) !== normalizeStr(accesibilidadFilter)) match = false;
            }
        } else if (showCampings && !showRoutes) {
            if (banosFilter !== 'all') {
                if (banosFilter === 'null_value') {
                    if (c['Servicios (Disponibilidad de Baños)'] !== null && c['Servicios (Disponibilidad de Baños)'] !== undefined && String(c['Servicios (Disponibilidad de Baños)']).trim() !== '') match = false;
                } else if (normalizeStr(c['Servicios (Disponibilidad de Baños)']) !== normalizeStr(banosFilter)) match = false;
            }

            if (electricidadFilter !== 'all') {
                if (electricidadFilter === 'null_value') {
                    if (c.Electricidad !== null && c.Electricidad !== undefined && String(c.Electricidad).trim() !== '') match = false;
                } else if (normalizeStr(c.Electricidad) !== normalizeStr(electricidadFilter)) match = false;
            }
        }

        return match;
    });

    // Convert campings to GeoJSON points for clustering
    const points = useMemo(() => {
        return filteredCampings.map(camping => ({
            type: 'Feature' as const,
            properties: {
                cluster: false,
                campingId: camping.id,
                camping: camping
            },
            geometry: {
                type: 'Point' as const,
                coordinates: [camping.geom.coordinates[0], camping.geom.coordinates[1]]
            }
        }));
    }, [filteredCampings]);

    const { clusters, supercluster } = useSupercluster({
        points,
        bounds: bounds || undefined,
        zoom: viewState.zoom,
        options: { radius: 75, maxZoom: 20 }
    });

    // Clustering para rutas (por sus midpoints)
    const { clusters: routeClusters, supercluster: routeSupercluster } = useSupercluster({
        points: routePoints,
        bounds: bounds || undefined,
        zoom: viewState.zoom,
        options: { radius: 60, maxZoom: 16 }
    });

    // Update bounds whenever the map moved or zoomed
    useEffect(() => {
        if (mapRef.current) {
            const mapBounds = mapRef.current.getMap().getBounds();
            setBounds([
                mapBounds.getWest(),
                mapBounds.getSouth(),
                mapBounds.getEast(),
                mapBounds.getNorth()
            ]);
        }
    }, [viewState]);

    const interactiveLayerIds = useMemo(() => {
        const ids = [];
        if (showRoutes) ids.push('routes-hit', 'routes');
        return ids;
    }, [showRoutes]);

    const handleSearch = async (query: string) => {
        setSearchQuery(query);
        if (query.length < 3) {
            setSearchResults([]);
            return;
        }

        setIsSearching(true);
        try {
            const { data: campings } = await supabase
                .from('campings')
                .select('*')
                .ilike('Nombre', `%${query}%`)
                .limit(5);

            const { data: routes } = await supabase
                .from('routes')
                .select('*')
                .ilike('name', `%${query}%`)
                .limit(5);

            const { data: parks } = await supabase
                .from('protected_areas')
                .select('*')
                .ilike('nombre', `%${query}%`)
                .limit(5);

            const combined = [
                ...(campings || []).map(c => ({ ...c, type: 'camping' })),
                ...(routes || []).map(r => ({ ...r, type: 'route' })),
                ...(parks || []).map(p => ({
                    ...p,
                    type: 'park',
                    displayName: p.nombre.replace(/^P\.N\.\s*/i, '').trim()
                }))
            ];
            setSearchResults(combined);
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setIsSearching(false);
        }
    };

    const handleRegionSelect = (region: typeof CHILE_REGIONS[0] | null) => {
        if (region === null) {
            setSelectedRegion(null);
            setActiveDropdown(null);
            return;
        }

        if (!mapRef.current) return;

        setSelectedRegion(region.name);
        setActiveDropdown(null);

        if (region.bbox) {
            mapRef.current.fitBounds(
                [
                    [region.bbox[0][0], region.bbox[0][1]],
                    [region.bbox[1][0], region.bbox[1][1]]
                ],
                {
                    padding: 40,
                    duration: 2000,
                    essential: true
                }
            );
        } else {
            mapRef.current.flyTo({
                center: [region.lon, region.lat],
                zoom: region.zoom,
                essential: true,
                padding: { left: SIDEBAR_WIDTH + MAP_SAFE_MARGIN }
            });
        }
    };

    const calculateBBox = (coordinates: any): [[number, number], [number, number]] => {
        let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;

        const process = (coords: any) => {
            if (Array.isArray(coords[0])) {
                coords.forEach(process);
            } else {
                const [lon, lat] = coords;
                if (lon < minLon) minLon = lon;
                if (lon > maxLon) maxLon = lon;
                if (lat < minLat) minLat = lat;
                if (lat > maxLat) maxLat = lat;
            }
        };

        process(coordinates);
        return [[minLon, minLat], [maxLon, maxLat]];
    };

    const getMapPadding = (type: 'park' | 'point' = 'park') => {
        if (typeof window === 'undefined') return { left: TOTAL_LEFT_OFFSET, top: 40, right: 40, bottom: 40 };
        const isMobileScreen = window.innerWidth < 768;
        if (isMobileScreen) {
            if (type === 'point') {
                // Campings / puntos: centrar entre buscador (top) y BottomSheet abierto (bottom)
                return { top: 120, bottom: Math.round(window.innerHeight * 0.48), left: 75, right: 10 };
            }
            // Parks (polígonos): compensar header+filtros arriba (~130px) y bottom nav (~80px)
            // Se agrega más padding arriba para que el shape quede centrado en la zona visible
            return { top: 140, bottom: 80, left: 75, right: 20 };
        }
        return { left: TOTAL_LEFT_OFFSET, top: 40, right: 40, bottom: 40 };
    };

    const flyToLocation = (item: any) => {
        if (!mapRef.current) return;

        if (item.type === 'park') {
            setSelectedParkForDetails(item);
            setIsParkDetailsMinimized(false);
            setSelectedCamping(null);
            setSelectedRoute(null);
            setSearchResults([]);

            const isMobileScreen = typeof window !== 'undefined' && window.innerWidth < 768;

            if (isMobileScreen && item.geom && item.geom.coordinates) {
                // === MOBILE: FitBounds directo sin zoom-out previo ===
                // Un solo movimiento para evitar el efecto de reposicionamiento tardío
                const bbox = item.geom.type === 'Point'
                    ? null
                    : calculateBBox(item.geom.coordinates);

                if (item.geom.type === 'Point') {
                    mapRef.current.flyTo({
                        center: item.geom.coordinates,
                        zoom: 12,
                        essential: true,
                        duration: 1200,
                        padding: getMapPadding()
                    });
                } else {
                    mapRef.current.fitBounds(bbox!, {
                        padding: getMapPadding(),
                        essential: true,
                        duration: 1200,
                        maxZoom: 14
                    });
                }
            } else {
                // === DESKTOP: navegación directa sin zoom-out previo ===
                setTimeout(() => {
                    if (item.geom && item.geom.coordinates && mapRef.current) {
                        if (item.geom.type === 'Point') {
                            mapRef.current.flyTo({
                                center: item.geom.coordinates,
                                zoom: 11,
                                essential: true,
                                padding: getMapPadding()
                            });
                        } else {
                            const bbox = calculateBBox(item.geom.coordinates);
                            mapRef.current.fitBounds(bbox, {
                                padding: getMapPadding(),
                                essential: true,
                                duration: 1500,
                                maxZoom: 13
                            });
                        }
                    }
                }, 350);
            }
            return;
        }

        const coords = item.geom?.coordinates;
        if (!coords) return;

        let center: [number, number] | undefined;
        if (item.geom.type === 'Point') {
            center = coords;
        } else if (item.geom.type === 'LineString') {
            center = coords[0];
        }

        if (item.type === 'route') {
            setSearchResults([]);
            setSearchQuery(item.Nombre || item.name);
            setSelectedRoute(item as Route);
            setSelectedCamping(null);

            if (selectedParkForDetails) {
                let isInsidePark = false;
                if (selectedParkForDetails.geom && item.geom) {
                    try {
                        isInsidePark = booleanIntersects(selectedParkForDetails.geom, item.geom);
                    } catch (e) {
                        console.warn("Intersection check failed", e);
                    }
                }

                if (isInsidePark) {
                    setIsParkDetailsMinimized(true);
                } else {
                    setSelectedParkForDetails(null);
                    setIsParkDetailsMinimized(false);
                }
            }

            if (mapRef.current) {
                const bbox = calculateBBox(item.geom.coordinates);
                mapRef.current.fitBounds(bbox, {
                    padding: getMapPadding(),
                    essential: true,
                    duration: 1500,
                    maxZoom: 14 // smoother zoom, not as deep
                });
            }
        } else if (center) {
            setSearchResults([]);
            setSearchQuery(item.Nombre || item.name);
            setSelectedCamping(item);
            setSelectedRoute(null);

            // Misma lógica que las rutas: verificar si el camping está dentro del parque
            if (selectedParkForDetails) {
                let isInsidePark = false;
                if (selectedParkForDetails.geom && item.geom) {
                    try {
                        isInsidePark = booleanIntersects(selectedParkForDetails.geom, item.geom);
                    } catch (e) {
                        console.warn('Intersection check (camping-park) failed', e);
                    }
                }

                if (isInsidePark) {
                    // Camping dentro del parque: minimizar panel del parque
                    // CampingDetails mostrará el botón "Volver al parque"
                    setIsParkDetailsMinimized(true);
                } else {
                    // Camping fuera del parque: cerrar el parque completamente
                    setSelectedParkForDetails(null);
                    setIsParkDetailsMinimized(false);
                }
            }

            if (mapRef.current && center) {
                mapRef.current.flyTo({
                    center: center,
                    zoom: 14,
                    essential: true,
                    duration: 1500,
                    padding: getMapPadding('point')
                });
            }
        }
    };

    const onMapClick = (event: any) => {
        const features = event.features;
        if (features && features.length > 0) {
            const feature = features[0];
            if (feature.layer.id === 'routes-hit' || feature.layer.id === 'routes') {
                const routeId = feature.properties.id;
                const route = routes.find(r => r.id === routeId);
                if (route) {
                    flyToLocation({ ...route, type: 'route' });
                }
            }
        }
    };

    const onMouseEnter = () => setCursor('pointer');
    const onMouseLeave = () => setCursor('auto');

    const selectedRegionData = CHILE_REGIONS.find(r => r.name === selectedRegion);
    const selectedRegionFullName = selectedRegionData?.fullName || '';

    // Dynamic Options Generators
    const generateOptions = (items: any[], getter: (item: any) => any) => {
        const uniqueValues = new Set<string | null>();
        let hasNull = false;

        items.forEach(item => {
            const val = getter(item);
            if (val === null || val === undefined || String(val).trim() === '') {
                hasNull = true;
            } else {
                uniqueValues.add(String(val).trim());
            }
        });

        const sortedOptions = Array.from(uniqueValues).sort().map(val => ({ label: val as string, value: val }));
        if (hasNull) {
            sortedOptions.push({ label: 'No especificado (null)', value: 'null_value' });
        }
        return sortedOptions;
    };

    const uniqueComunas = useMemo(() => {
        const comunas = new Set<string>();
        campings.forEach(c => c.Comuna && comunas.add(c.Comuna));
        routes.forEach(r => r.Comuna && comunas.add(r.Comuna));
        return Array.from(comunas).sort().map(c => ({ label: c, value: c }));
    }, [campings, routes]);

    const ACCESIBILIDAD_OPTIONS = useMemo(() => generateOptions(routes, r => r.Accesibilidad), [routes]);
    // The user requested Acceso from campings for the camping filter, but MapMain uses 'Accesibilidad' for Both. Let's provide routes' Accesibilidad for now, as it only filters routes in the 'Both' view.
    const BANOS_OPTIONS = useMemo(() => generateOptions(campings, c => c['Servicios (Disponibilidad de Baños)']), [campings]);
    const ELECTRICIDAD_OPTIONS = useMemo(() => generateOptions(campings, c => c.Electricidad), [campings]);
    const DIFICULTAD_OPTIONS = useMemo(() => generateOptions(routes, r => r.difficulty), [routes]);
    const TIEMPO_OPTIONS = useMemo(() => generateOptions(routes, r => r['Tiempo estimado']), [routes]);

    // For distance, it might be better to keep predefined ranges or generate from actual distances
    const DISTANCIA_OPTIONS = [
        { label: '0-2 km', value: '0-2' }, { label: '2-5 km', value: '2-5' }, { label: '5+ km', value: '5+' }
    ];

    const renderFilterDropdown = (
        id: string,
        label: string,
        icon: React.ReactNode,
        value: string | null,
        options: { label: string, value: string | null }[],
        onSelect: (val: string | null) => void,
        mobileAlign: 'left' | 'right' | 'center' = 'left'
    ) => {
        const isOpen = activeDropdown === id;

        // Posición del panel en mobile según su lugar en la barra
        const mobilePos =
            mobileAlign === 'right' ? 'right-0 md:right-auto md:left-0' :
                mobileAlign === 'center' ? 'left-1/2 -translate-x-1/2 md:translate-x-0 md:left-0' :
                    'left-0'; // 'left' default

        return (
            <div className="relative">
                <button
                    onClick={() => setActiveDropdown(isOpen ? null : id)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md transition-all border whitespace-nowrap shadow-sm text-[11px] font-bold ${(value && value !== 'all')
                        ? 'bg-[#1a130f]/90 border-[#26a69a]/50 text-[#26a69a] shadow-[0_0_10px_rgba(38,166,154,0.2)]'
                        : 'bg-[#2a1e16]/80 border-[#1a130f] text-[#d2c2b3] hover:bg-[#1a130f]/80 hover:border-[#26a69a]/40'
                        }`}
                >
                    {icon}
                    <span className="max-w-[100px] truncate">
                        {(value && value !== 'all') ? options.find(o => o.value === value)?.label || value : label}
                    </span>
                    <ChevronDown size={14} className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''} ${(value && value !== 'all') ? 'text-[#26a69a]' : 'text-[#d2c2b3]/70'}`} />
                </button>

                {isOpen && (
                    <>
                        <div
                            className="fixed inset-0 z-40"
                            onClick={() => setActiveDropdown(null)}
                        />
                        <div className={`absolute top-full mt-1 md:mt-3 ${mobilePos} w-52 md:w-64 max-w-[calc(100vw-16px)] bg-[#2a1e16]/95 backdrop-blur-md rounded-2xl shadow-2xl border border-[#1a130f] overflow-hidden z-[100] animate-in fade-in slide-in-from-top-4 duration-300`}>
                            <div className="bg-[#1a130f]/60 px-4 py-2 border-b border-[#2a1e16]">
                                <p className="text-[10px] font-black uppercase tracking-widest text-[#26a69a]">Seleccionar {label}</p>
                            </div>
                            <div className="max-h-72 overflow-y-auto custom-scrollbar p-1">
                                <button
                                    onClick={() => { onSelect('all'); setActiveDropdown(null); }}
                                    className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-3 mb-0.5 ${value === 'all' || value === null
                                        ? 'bg-[#1a130f] text-[#26a69a] shadow-lg shadow-[#1a130f]'
                                        : 'text-[#d2c2b3] hover:bg-[#1a130f]/50 hover:text-[#26a69a]'
                                        }`}
                                >
                                    <div className={`w-2 h-2 rounded-full ${value === 'all' || value === null ? 'bg-[#26a69a]' : 'bg-[#d2c2b3] opacity-40'}`}></div>
                                    Todos
                                </button>
                                <div className="h-px bg-[#1a130f] my-1 mx-2"></div>
                                {options.map((opt) => (
                                    <button
                                        key={opt.value || 'null'}
                                        onClick={() => { onSelect(opt.value); setActiveDropdown(null); }}
                                        className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-3 mb-0.5 last:mb-0 ${value === opt.value
                                            ? 'bg-[#1a130f] text-[#26a69a] shadow-lg shadow-[#1a130f]'
                                            : 'text-[#d2c2b3] hover:bg-[#1a130f]/50 hover:text-[#26a69a]'
                                            }`}
                                    >
                                        <div className={`w-2 h-2 rounded-full ${value === opt.value ? 'bg-[#26a69a]' : 'bg-[#26a69a] opacity-0 group-hover:opacity-100'}`}></div>
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>
        );
    };

    return (
        <div className="w-screen h-screen relative">
            <Map
                {...viewState}
                ref={mapRef}
                onMove={evt => setViewState(evt.viewState)}
                onMoveEnd={handleMoveEnd}
                onClick={onMapClick}
                onMouseEnter={onMouseEnter}
                onMouseLeave={onMouseLeave}
                cursor={cursor}
                interactiveLayerIds={interactiveLayerIds}
                style={MAP_CONTAINER_STYLE}
                mapStyle={MAP_STYLES[basemapType]?.uri || MAP_STYLES[basemapType]}
                padding={mapPadding}
            >
                {/* User Location Marker */}
                {userLat && userLon && (
                    <Marker longitude={userLon} latitude={userLat} anchor="center">
                        <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
                    </Marker>
                )}

                {/* Chile Regions Layer */}
                <Source
                    id="chile-regions-source"
                    type="geojson"
                    data="https://raw.githubusercontent.com/caracena/chile-geojson/master/regiones.json"
                >
                    <Layer
                        id="chile-regions-layer"
                        type="line"
                        paint={{
                            'line-color': '#ffffff',
                            'line-width': 1.5,
                            'line-opacity': 0.6
                        }}
                    />
                    {selectedRegion && (
                        <Layer
                            id="chile-regions-highlight"
                            type="line"
                            filter={['==', ['get', 'Region'], selectedRegionFullName]}
                            paint={{
                                'line-color': '#10b981',
                                'line-width': 4,
                                'line-opacity': 1
                            }}
                        />
                    )}
                </Source>

                {/* National Parks Layer - Only show highlighted selected park from DB */}
                {selectedParkForDetails && (
                    <Source id="parks-source" type="geojson" data={{
                        type: 'FeatureCollection',
                        features: [{
                            type: 'Feature',
                            geometry: selectedParkForDetails.geom,
                            properties: { ...selectedParkForDetails }
                        }]
                    }}>
                        <Layer
                            id="parks-fill"
                            type="fill"
                            paint={{
                                'fill-color': '#34d399', // Lighter green (emerald-400)
                                'fill-opacity': 0.025 // 10% of original 0.25 opacity
                            }}
                        />
                        <Layer
                            id="parks-outline-outer"
                            type="line"
                            paint={{
                                'line-color': '#047857', // High contrast emerald-700
                                'line-width': 10,
                                'line-opacity': 0.8
                            }}
                        />
                        <Layer
                            id="parks-outline-inner"
                            type="line"
                            paint={{
                                'line-color': '#10b981', // emerald-500
                                'line-width': 5,
                                'line-opacity': 1
                            }}
                        />
                    </Source>
                )}

                {/* Main Cities Layer */}
                <Source id="cities-source" type="geojson" data={citiesData as any}>
                    <Layer
                        id="cities-labels"
                        type="symbol"
                        layout={{
                            'text-field': ['get', 'name'],
                            'text-size': [
                                'interpolate', ['linear'], ['zoom'],
                                5, 10,
                                10, 14
                            ],
                            'text-offset': [0, 0.5],
                            'text-anchor': 'top',
                            'text-allow-overlap': false,
                            'text-ignore-placement': false
                        }}
                        paint={{
                            'text-color': '#ffffff',
                            'text-halo-color': 'rgba(0, 0, 0, 0.8)',
                            'text-halo-width': 2
                        }}
                    />
                </Source>
                {/* Render Routes */}
                {showRoutes && (
                    <Source id="routes-source" type="geojson" data={routesGeoJSON as any}>
                        {/* Hidden wider hit-box for easier clicking */}
                        <Layer
                            id="routes-hit"
                            type="line"
                            paint={{
                                'line-width': 20,
                                'line-color': 'rgba(0,0,0,0)'
                            }}
                        />
                        {/* Default Outer White Border - Visible ONLY when NO route is selected */}
                        <Layer
                            id="routes-border-default"
                            type="line"
                            filter={['!=', !!selectedRoute, true]}
                            paint={{
                                'line-width': 8, // Much thicker default border
                                'line-color': '#ffffff',
                                'line-opacity': 0.9
                            }}
                        />
                        {/* Selected Route Outer White Border - Visible ONLY for the selected route */}
                        <Layer
                            id="routes-border-selected"
                            type="line"
                            filter={['==', ['get', 'isSelected'], true]}
                            paint={{
                                'line-width': 10, // Even thicker border for the selected route
                                'line-color': '#ffffff',
                                'line-opacity': 1
                            }}
                        />
                        {/* Inner Segmented Line (Light Military Brown #BCA27F) - Visible for ALL routes */}
                        <Layer
                            id="routes-inner"
                            type="line"
                            paint={{
                                'line-color': '#BCA27F',
                                // Thicker if selected (6), otherwise normal inner thickness (4)
                                'line-width': ['case', ['==', ['get', 'isSelected'], true], 6, 4],
                                // Longer segmentations: e.g., 3x width dash, 2.5x width gap
                                'line-dasharray': [3, 2.5]
                            }}
                        />
                    </Source>
                )}

                {/* Render Campings as Markers or Clusters */}
                {showCampings && clusters.map(cluster => {
                    const [longitude, latitude] = cluster.geometry.coordinates;
                    const {
                        cluster: isCluster,
                        point_count: pointCount
                    } = cluster.properties as any;

                    if (isCluster) {
                        return (
                            <Marker
                                key={`cluster-${cluster.id}`}
                                longitude={longitude}
                                latitude={latitude}
                                anchor="center"
                                onClick={e => {
                                    e.originalEvent.stopPropagation();
                                    const expansionZoom = Math.min(
                                        supercluster?.getClusterExpansionZoom(cluster.id as number) || viewState.zoom + 2,
                                        20
                                    );
                                    mapRef.current?.flyTo({
                                        center: [longitude, latitude],
                                        zoom: expansionZoom,
                                        speed: 1
                                    });
                                }}
                            >
                                <div className="flex items-center justify-center cursor-pointer group">
                                    <div className="bg-[#1BB39A] px-3 py-1.5 rounded-full shadow-2xl border-2 border-white flex items-center gap-1.5 transform transition-all group-hover:scale-110 group-hover:bg-[#169a84]">
                                        <Tent size={14} className="text-white" />
                                        <span className="text-white text-xs font-black leading-none">{pointCount}</span>
                                    </div>
                                </div>
                            </Marker>
                        );
                    }

                    const camp = cluster.properties.camping;
                    return (
                        <Marker
                            key={camp.id}
                            longitude={longitude}
                            latitude={latitude}
                            anchor="bottom"
                            onClick={e => {
                                e.originalEvent.stopPropagation();
                                flyToLocation({ ...camp, type: 'camping' });
                            }}
                        >
                            <div className="flex flex-col items-center group cursor-pointer">
                                <div className="bg-[#1BB39A] p-2 rounded-full shadow-lg border-2 border-white transform transition-transform group-hover:scale-125 group-hover:bg-[#169a84]">
                                    <Tent size={16} className="text-white" />
                                </div>
                                <span className="mt-1 px-2 py-0.5 bg-gray-900/80 backdrop-blur-sm text-white text-[10px] font-bold rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                    {camp.Nombre || camp.name}
                                </span>
                            </div>
                        </Marker>
                    );
                })}

                {/* Iconos y clusters en midpoint de cada ruta filtrada */}
                {showRoutes && routeClusters.map((cluster, i) => {
                    const [longitude, latitude] = cluster.geometry.coordinates;
                    const { cluster: isCluster, point_count: pointCount } = cluster.properties as any;

                    if (isCluster) {
                        return (
                            <Marker
                                key={`route-cluster-${cluster.id}`}
                                longitude={longitude}
                                latitude={latitude}
                                anchor="center"
                                onClick={e => {
                                    e.originalEvent.stopPropagation();
                                    const expansionZoom = Math.min(
                                        routeSupercluster?.getClusterExpansionZoom(cluster.id as number) || viewState.zoom + 2,
                                        20
                                    );
                                    mapRef.current?.flyTo({ center: [longitude, latitude], zoom: expansionZoom, speed: 1 });
                                }}
                            >
                                <div className="flex items-center justify-center cursor-pointer group">
                                    <div className="bg-[#BCA27F] px-3 py-1.5 rounded-full shadow-2xl border-2 border-white flex items-center gap-1.5 transform transition-all group-hover:scale-110 group-hover:bg-[#a88d6a]">
                                        <RouteIcon size={14} className="text-white" />
                                        <span className="text-white text-xs font-black leading-none">{pointCount}</span>
                                    </div>
                                </div>
                            </Marker>
                        );
                    }

                    const route = cluster.properties.route;
                    // Ocultar icono si la ruta está seleccionada
                    if (route.isSelected) return null;

                    return (
                        <Marker
                            key={`route-mid-${route.id ?? i}`}
                            longitude={longitude}
                            latitude={latitude}
                            anchor="center"
                            onClick={e => {
                                e.originalEvent.stopPropagation();
                                const fullRoute = routes.find(r => r.id === route.id);
                                if (fullRoute) flyToLocation({ ...fullRoute, type: 'route' });
                            }}
                        >
                            <div className="flex flex-col items-center group cursor-pointer">
                                <div className="p-1.5 rounded-full shadow-lg border-2 border-white/80 bg-[#BCA27F] transform transition-transform group-hover:scale-125 group-hover:bg-[#a88d6a]">
                                    <RouteIcon size={13} className="text-white" />
                                </div>
                            </div>
                        </Marker>
                    );
                })}

            </Map>

            {/* Sidebar Controls */}
            <div className={`absolute top-1/2 -translate-y-1/2 flex flex-col items-center gap-4 z-20 transition-all duration-300 ease-in-out ${selectedCamping || selectedRoute || selectedParkForDetails ? 'left-0 md:left-[416px]' : 'left-0 md:left-2'}`}>

                {/* Independent Pudu Emblem Button */}
                <button
                    onClick={() => setIsParksModalOpen(true)}
                    className="relative w-24 h-24 mb-2 transition-all duration-300 hover:scale-110 hover:-translate-y-1 drop-shadow-[0_10px_15px_rgba(38,166,154,0.4)] hover:drop-shadow-[0_20px_25px_rgba(38,166,154,0.6)] flex items-center justify-center shrink-0"
                    title="Explorar Parques Nacionales"
                >
                    <img src="/pudu_transparent.png" alt="Parques Nacionales" className="w-full h-full object-contain" />
                </button>

                <div className="flex flex-col gap-3 ml-2">
                    <button
                        onClick={() => setShowCampings(!showCampings)}
                        className={`p-3 rounded-full backdrop-blur-md transition-all duration-300 border shadow-lg ${showCampings ? 'bg-[#1a130f]/90 text-[#26a69a] border-[#26a69a]/50 shadow-[0_0_15px_rgba(38,166,154,0.3)] scale-110' : 'bg-[#2a1e16]/80 text-[#d2c2b3] border-[#1a130f] hover:bg-[#1a130f]/80 hover:text-[#26a69a]'}`}
                        title={showCampings ? "Ocultar Campings" : "Mostrar Campings"}
                    >
                        <Tent size={24} className={showCampings ? "fill-[rgba(38,166,154,0.2)]" : ""} />
                    </button>
                    <button
                        onClick={() => setShowRoutes(!showRoutes)}
                        className={`p-3 rounded-full backdrop-blur-md transition-all duration-300 border shadow-lg ${showRoutes ? 'bg-[#1a130f]/90 text-[#26a69a] border-[#26a69a]/50 shadow-[0_0_15px_rgba(38,166,154,0.3)] scale-110' : 'bg-[#2a1e16]/80 text-[#d2c2b3] border-[#1a130f] hover:bg-[#1a130f]/80 hover:text-[#26a69a]'}`}
                        title={showRoutes ? "Ocultar Rutas" : "Mostrar Rutas"}
                    >
                        <RouteIcon size={24} className={showRoutes ? "stroke-[2.5px]" : ""} />
                    </button>
                    <div className="relative">
                        <button
                            onClick={() => setShowBasemapMenu(!showBasemapMenu)}
                            className={`p-3 rounded-full backdrop-blur-md transition-all duration-300 border shadow-lg bg-[#2a1e16]/80 text-[#d2c2b3] border-[#1a130f] hover:bg-[#1a130f]/80 hover:text-[#26a69a] hover:border-[#26a69a]/40 ${showBasemapMenu ? 'bg-[#1a130f]/90 text-[#26a69a] border-[#26a69a]/50 shadow-[0_0_15px_rgba(38,166,154,0.3)] scale-110' : ''}`}
                            title="Mapas Base"
                        >
                            <Layers size={24} />
                        </button>

                        {showBasemapMenu && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setShowBasemapMenu(false)} />
                                <div className="absolute left-[120%] top-0 w-48 bg-[#2a1e16]/95 backdrop-blur-md rounded-2xl shadow-2xl border border-[#1a130f] flex flex-col overflow-hidden z-[100] animate-in fade-in slide-in-from-left-4 duration-300">
                                    <div className="bg-[#1a130f]/60 px-4 py-3 border-b border-[#2a1e16]">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-[#26a69a]">Tipo de Mapa</p>
                                    </div>
                                    <div className="p-2 flex flex-col gap-1">
                                        <button
                                            onClick={() => { setBasemapType('satellite'); setShowBasemapMenu(false); }}
                                            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-3 ${basemapType === 'satellite' ? 'bg-[#1a130f] text-[#26a69a] shadow-lg shadow-[#1a130f]' : 'text-[#d2c2b3] hover:bg-[#1a130f]/50 hover:text-[#26a69a]'}`}
                                        >
                                            <div className={`w-2 h-2 rounded-full ${basemapType === 'satellite' ? 'bg-[#26a69a]' : 'bg-[#26a69a] opacity-0 group-hover:opacity-100'}`}></div>
                                            Satélite
                                        </button>
                                        <button
                                            onClick={() => { setBasemapType('openmaptiles'); setShowBasemapMenu(false); }}
                                            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-3 ${basemapType === 'openmaptiles' ? 'bg-[#1a130f] text-[#26a69a] shadow-lg shadow-[#1a130f]' : 'text-[#d2c2b3] hover:bg-[#1a130f]/50 hover:text-[#26a69a]'}`}
                                        >
                                            <div className={`w-2 h-2 rounded-full ${basemapType === 'openmaptiles' ? 'bg-[#26a69a]' : 'bg-[#26a69a] opacity-0 group-hover:opacity-100'}`}></div>
                                            OpenMapTiles
                                        </button>
                                        <button
                                            onClick={() => { setBasemapType('terrain'); setShowBasemapMenu(false); }}
                                            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-3 ${basemapType === 'terrain' ? 'bg-[#1a130f] text-[#26a69a] shadow-lg shadow-[#1a130f]' : 'text-[#d2c2b3] hover:bg-[#1a130f]/50 hover:text-[#26a69a]'}`}
                                        >
                                            <div className={`w-2 h-2 rounded-full ${basemapType === 'terrain' ? 'bg-[#26a69a]' : 'bg-[#26a69a] opacity-0 group-hover:opacity-100'}`}></div>
                                            🏔 Terreno
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Detailed View Sidebars */}
            {selectedCamping && (
                <CampingDetails
                    camping={selectedCamping}
                    onClose={() => {
                        setSelectedCamping(null);
                        // Si había un parque minimizado, restaurarlo al cerrar el camping
                        if (isParkDetailsMinimized) {
                            setIsParkDetailsMinimized(false);
                        }
                    }}
                    onBackToPark={selectedParkForDetails && isParkDetailsMinimized ? () => {
                        setSelectedCamping(null);
                        setIsParkDetailsMinimized(false);
                    } : undefined}
                />
            )}

            {selectedRoute && (
                <RouteDetails
                    route={selectedRoute}
                    onClose={() => {
                        setSelectedRoute(null);
                        setSelectedParkForDetails(null);
                        setIsParkDetailsMinimized(false);
                    }}
                    onBackToPark={selectedParkForDetails && isParkDetailsMinimized ? () => {
                        setIsParkDetailsMinimized(false);
                        setSelectedRoute(null);
                        if (mapRef.current && selectedParkForDetails?.geom?.coordinates) {
                            if (selectedParkForDetails.geom.type === 'Point') {
                                mapRef.current.flyTo({
                                    center: selectedParkForDetails.geom.coordinates,
                                    zoom: 12,
                                    essential: true,
                                    padding: getMapPadding()
                                });
                            } else {
                                const bbox = calculateBBox(selectedParkForDetails.geom.coordinates);
                                mapRef.current.fitBounds(bbox, {
                                    padding: getMapPadding(),
                                    essential: true,
                                    duration: 1200,
                                    maxZoom: 14
                                });
                            }
                        }
                    } : undefined}
                />
            )}

            {/* Top Bar with Search */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-20">
                <div className="bg-[#2a1e16]/80 backdrop-blur-md rounded-full shadow-lg flex items-center p-2.5 border border-[#1a130f]">
                    <Tent className="text-[#26a69a] ml-2 mr-2" />
                    <input
                        type="text"
                        placeholder="Buscar camping, ruta o parque..."
                        className="bg-transparent border-none outline-none flex-grow text-[#d2c2b3] placeholder-[#d2c2b3]/60 font-medium text-sm"
                        value={searchQuery}
                        onChange={(e) => handleSearch(e.target.value)}
                    />
                    {isSearching ? (
                        <div className="w-4 h-4 border-2 border-[#26a69a] border-t-transparent rounded-full animate-spin mr-2"></div>
                    ) : (
                        <div className="w-4 mr-2"></div>
                    )}
                </div>

                {/* Advanced Filters Sub-bar */}
                <div className="mt-2 flex gap-2 pb-1 relative flex-wrap">

                    {/* Ambos activados (Campings y Rutas) */}
                    {showCampings && showRoutes && (
                        <>
                            {renderFilterDropdown(
                                'region', 'Región', <MapPin size={14} className={selectedRegion ? 'text-[#26a69a]' : 'text-[#26a69a] opacity-80'} />,
                                selectedRegion, CHILE_REGIONS.map(r => ({ label: r.name, value: r.name })),
                                (val) => handleRegionSelect(CHILE_REGIONS.find(r => r.name === val) || null),
                                'left'
                            )}
                            {renderFilterDropdown(
                                'comuna', 'Comuna', <MapPin size={14} className={comunaFilter !== 'all' ? 'text-[#26a69a]' : 'text-[#26a69a] opacity-80'} />,
                                comunaFilter, uniqueComunas, (val) => setComunaFilter(val || 'all'),
                                'center'
                            )}
                            {renderFilterDropdown(
                                'accesibilidad', 'Accesibilidad', <Tent size={14} className={accesibilidadFilter !== 'all' ? 'text-[#26a69a]' : 'text-[#26a69a] opacity-80'} />,
                                accesibilidadFilter, ACCESIBILIDAD_OPTIONS, (val) => setAccesibilidadFilter(val || 'all'),
                                'right'
                            )}
                        </>
                    )}

                    {/* Solo Campings */}
                    {showCampings && !showRoutes && (
                        <>
                            {renderFilterDropdown(
                                'banos', 'Baños', <Tent size={14} className={banosFilter !== 'all' ? 'text-[#26a69a]' : 'text-[#26a69a] opacity-80'} />,
                                banosFilter, BANOS_OPTIONS, (val) => setBanosFilter(val || 'all'),
                                'left'
                            )}
                            {renderFilterDropdown(
                                'electricidad', 'Electricidad', <Tent size={14} className={electricidadFilter !== 'all' ? 'text-[#26a69a]' : 'text-[#26a69a] opacity-80'} />,
                                electricidadFilter, ELECTRICIDAD_OPTIONS, (val) => setElectricidadFilter(val || 'all'),
                                'right'
                            )}
                        </>
                    )}

                    {/* Solo Rutas */}
                    {!showCampings && showRoutes && (
                        <>
                            {renderFilterDropdown(
                                'dificultad', 'Dificultad', <Signal size={14} className={difficultyFilter !== 'all' ? 'text-[#26a69a]' : 'text-[#26a69a] opacity-80'} />,
                                difficultyFilter, DIFICULTAD_OPTIONS, (val) => setDifficultyFilter(val || 'all'),
                                'left'
                            )}
                            {renderFilterDropdown(
                                'distancia', 'Distancia', <RouteIcon size={14} className={distanciaFilter !== 'all' ? 'text-[#26a69a]' : 'text-[#26a69a] opacity-80'} />,
                                distanciaFilter, DISTANCIA_OPTIONS, (val) => setDistanciaFilter(val || 'all'),
                                'center'
                            )}
                            {renderFilterDropdown(
                                'tiempo', 'Tiempo Est.', <RouteIcon size={14} className={tiempoFilter !== 'all' ? 'text-[#26a69a]' : 'text-[#26a69a] opacity-80'} />,
                                tiempoFilter, TIEMPO_OPTIONS, (val) => setTiempoFilter(val || 'all'),
                                'right'
                            )}
                        </>
                    )}

                </div>

                {/* Search Results Dropdown */}
                {searchResults.length > 0 && (
                    <div className="mt-2 bg-white/95 backdrop-blur rounded-xl shadow-xl border border-gray-100 overflow-hidden max-h-60 overflow-y-auto">
                        {searchResults.map((item) => (
                            <button
                                key={item.id}
                                className="w-full text-left px-4 py-3 hover:bg-emerald-50 flex items-center gap-3 border-b border-gray-100 last:border-0 transition-colors"
                                onClick={() => flyToLocation(item)}
                            >
                                {item.type === 'camping' ? (
                                    <div className="bg-red-100 p-2 rounded-full">
                                        <Tent size={16} className="fill-red-600 text-white" strokeWidth={2} />
                                    </div>
                                ) : (
                                    <div className="bg-blue-100 p-2 rounded-full">
                                        <Crosshair size={16} className="text-blue-600" />
                                    </div>
                                )}
                                <div>
                                    <p className="font-bold text-gray-800 text-sm">{item.Nombre || item.name}</p>
                                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                                        {item.type === 'camping' ? 'Camping' : 'Ruta'}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <ParksModal
                isOpen={isParksModalOpen}
                onClose={() => setIsParksModalOpen(false)}
                protectedAreas={protectedAreas}
                onSelectArea={(area) => {
                    setIsParksModalOpen(false);
                    flyToLocation({ ...area, type: 'park' }); // Still uses park details view
                }}
            />

            {selectedParkForDetails && !isParkDetailsMinimized && (
                <ParkDetails
                    park={selectedParkForDetails}
                    onClose={() => {
                        setSelectedParkForDetails(null);
                        setIsParkDetailsMinimized(false);
                    }}
                />
            )}

            {/* Botón "Volver al Parque" — SOLO DESKTOP, centrado encima de la barra inferior */}
            {selectedParkForDetails && isParkDetailsMinimized && (
                <div className="hidden md:flex absolute bottom-32 left-1/2 -translate-x-1/2 z-40">
                    <button
                        onClick={() => {
                            setIsParkDetailsMinimized(false);
                            setSelectedRoute(null);
                            if (mapRef.current && selectedParkForDetails?.geom?.coordinates) {
                                if (selectedParkForDetails.geom.type === 'Point') {
                                    mapRef.current.flyTo({
                                        center: selectedParkForDetails.geom.coordinates,
                                        zoom: 12,
                                        essential: true,
                                        padding: getMapPadding()
                                    });
                                } else {
                                    const bbox = calculateBBox(selectedParkForDetails.geom.coordinates);
                                    mapRef.current.fitBounds(bbox, {
                                        padding: getMapPadding(),
                                        essential: true,
                                        duration: 1200,
                                        maxZoom: 14
                                    });
                                }
                            }
                        }}
                        className="bg-white/95 backdrop-blur-md shadow-2xl border-[3px] border-[#2D5A27] rounded-full py-3 px-7 flex items-center gap-3 hover:bg-[#f0f7ef] transition-all text-[#2D5A27] font-bold hover:scale-105 active:scale-95"
                    >
                        <Trees size={22} />
                        <span className="text-base">Volver al Parque</span>
                    </button>
                </div>
            )}

            {/* Top Right Action Buttons Group */}
            <div className="absolute top-[180px] md:top-4 right-4 flex flex-col gap-3 z-10">
                {/* Logout Button */}
                <button
                    className="p-2 bg-white/90 backdrop-blur rounded-lg shadow-lg hover:bg-red-50 text-red-600 transition-colors flex items-center justify-center"
                    onClick={onLogout}
                    title="Cerrar sesión"
                >
                    <LogOut size={16} />
                </button>

                {/* Report Button */}
                <button
                    className="p-2 bg-white/90 backdrop-blur rounded-lg shadow-lg hover:bg-orange-50 text-orange-500 transition-colors flex items-center justify-center"
                    onClick={() => {
                        console.log("Report form opening soon...");
                    }}
                    title="Reportar problema"
                >
                    <Flag size={16} />
                </button>
            </div>

            {/* Geolocate Button */}
            <button
                className="absolute bottom-6 right-6 p-3 bg-white rounded-full shadow-lg hover:bg-gray-50 transition-colors z-10"
                onClick={() => {
                    if (userLat && userLon && mapRef.current) {
                        mapRef.current.flyTo({ center: [userLon, userLat], zoom: 14 });
                    }
                }}
                title="Find my location"
            >
                <Crosshair className={userLat ? "text-blue-600" : "text-gray-400"} />
            </button>
        </div >
    );
}
