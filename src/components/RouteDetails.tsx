import { X, Navigation, Clock, Download, MapPin, Droplets, Ruler, TrendingUp, Accessibility, PawPrint } from 'lucide-react';
import { type Route } from '../types';

interface RouteDetailsProps {
    route: Route;
    onClose: () => void;
}

const difficultyColors = {
    'Fácil': 'text-green-500 bg-green-500/10 border-green-500/20',
    'Media': 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
    'Difícil': 'text-red-500 bg-red-500/10 border-red-500/20',
    'Experto': 'text-purple-500 bg-purple-500/10 border-purple-500/20'
};

export function RouteDetails({ route, onClose }: RouteDetailsProps) {
    const duration = route["Tiempo estimado"] || 'N/A';
    const difficulty = route.difficulty || 'Media';

    const isPetFriendly = route["Pet-friendly"]?.toLowerCase().includes('si');

    return (
        <div className="absolute inset-y-0 left-0 w-full md:w-[400px] bg-gray-900 text-white shadow-2xl z-30 flex flex-col transform transition-transform duration-300 ease-in-out border-r border-white/10">
            {/* Hero Image */}
            <div className="relative h-64 w-full">
                <img
                    src={route.Fotos || `https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&q=80&w=800`}
                    alt={route.name}
                    className="w-full h-full object-cover"
                />
                <button
                    onClick={onClose}
                    className="absolute top-4 left-4 p-2 bg-black/40 backdrop-blur-md rounded-full hover:bg-black/60 transition-colors"
                >
                    <X size={20} />
                </button>
                <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-gray-900 to-transparent"></div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                {/* Header Info */}
                <div>
                    <h2 className="text-3xl font-bold mb-3">{route.name}</h2>
                    <div className="flex flex-wrap gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${difficultyColors[difficulty] || difficultyColors['Media']}`}>
                            {difficulty}
                        </span>
                        <div className="flex items-center gap-1 bg-white/5 px-3 py-1 rounded-full text-xs text-gray-400">
                            <MapPin size={12} className="text-emerald-500" />
                            <span>{route["Región"] || 'Chile'}</span>
                        </div>
                    </div>
                </div>

                {/* Technical Grid */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex flex-col gap-1 text-center">
                        <Ruler size={18} className="mx-auto text-blue-400" />
                        <span className="text-[10px] text-gray-500 uppercase font-bold">Distancia</span>
                        <span className="text-sm font-semibold">{route["Distancia"] || '--'}</span>
                    </div>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex flex-col gap-1 text-center">
                        <Clock size={18} className="mx-auto text-emerald-400" />
                        <span className="text-[10px] text-gray-500 uppercase font-bold">Tiempo</span>
                        <span className="text-sm font-semibold">{duration}</span>
                    </div>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex flex-col gap-1 text-center">
                        <TrendingUp size={18} className="mx-auto text-yellow-500" />
                        <span className="text-[10px] text-gray-500 uppercase font-bold">Desnivel</span>
                        <span className="text-sm font-semibold">{route["Desnivel"] || '--'}</span>
                    </div>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex flex-col gap-1 text-center">
                        <Droplets size={18} className="mx-auto text-cyan-400" />
                        <span className="text-[10px] text-gray-500 uppercase font-bold">Agua</span>
                        <span className="text-sm font-semibold line-clamp-1">{route["Agua"] || 'No hay'}</span>
                    </div>
                </div>

                {/* Characteristics */}
                <div className="space-y-3">
                    <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider">Detalles adicionales</h3>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl text-sm">
                            <div className="flex items-center gap-3">
                                <Accessibility size={18} className="text-gray-400" />
                                <span>Accesibilidad</span>
                            </div>
                            <span className="font-semibold text-gray-300">{route["Accesibilidad"] || 'Normal'}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl text-sm">
                            <div className="flex items-center gap-3">
                                <PawPrint size={18} className={isPetFriendly ? "text-emerald-500" : "text-red-400"} />
                                <span>Mascotas</span>
                            </div>
                            <span className="font-semibold text-gray-300">
                                {isPetFriendly ? 'Permitidas' : 'No permitidas'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3 pt-4">
                    <button className="flex items-center justify-center gap-3 p-4 bg-emerald-600 hover:bg-emerald-500 transition-colors rounded-2xl font-bold">
                        <Navigation size={20} />
                        Mapa
                    </button>
                    <button className="flex items-center justify-center gap-3 p-4 bg-white/5 hover:bg-white/10 transition-colors rounded-2xl font-bold">
                        <Download size={20} />
                        Offline
                    </button>
                </div>
            </div>
        </div>
    );
}

