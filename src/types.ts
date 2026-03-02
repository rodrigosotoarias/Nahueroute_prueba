export interface Camping {
    id: string;
    name: string; // Keep for compatibility if used in code
    "Nombre"?: string; // Actual DB column name seen in results
    rating: number;
    "Valoracion"?: string; // DB uses Valoracion string like "4,8"
    amenities: any;
    "Pet-friendly"?: string;
    "Mascotas"?: string;
    "Región"?: string;
    "Comuna"?: string;
    "Telefono"?: string;
    "Fotos"?: string;
    "Reseñas"?: string;
    "Ducha (Agua Caliente)"?: string;
    "Electricidad"?: string;
    "Agua"?: string;
    "Mesas"?: string;
    "Tipo (libre/refugio/camping organizado)"?: string;
    "Estado"?: string;
    "Web"?: string;
    "Costo"?: string;
    "Servicios (Baños)"?: string;
    "Servicios (Disponibilidad de Baños)"?: string;
    "Acceso"?: string;
    geom: any; // GeoJSON Point
    created_at: string;
}

export interface Route {
    id: string;
    name: string;
    difficulty: 'Fácil' | 'Media' | 'Difícil' | 'Experto' | null;
    "Pet-friendly": string;
    "Comuna": string;
    "Desnivel": string;
    "Región": string;
    "Tiempo estimado": string;
    "Accesibilidad": string;
    "Distancia": string;
    "Rating": number;
    "Agua": string;
    "Mascotas": string;
    "Fotos": string;
    geom: any; // GeoJSON LineString
    created_at: string;
}
