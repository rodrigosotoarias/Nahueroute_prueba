import { X, Navigation, Clock, Droplets, Ruler, TrendingUp, Accessibility, PawPrint, MapPin } from 'lucide-react';
import { type Route } from '../types';

interface RouteDetailsProps {
    route: Route;
    onClose: () => void;
}

const difficultyColors: Record<string, string> = {
    'Fácil': 'text-green-400',
    'Media': 'text-yellow-500',
    'Difícil': 'text-red-400',
    'Experto': 'text-purple-400'
};

export function RouteDetails({ route, onClose }: RouteDetailsProps) {
    const duration = route["Tiempo estimado"] || 'N/A';
    const difficulty = route.difficulty || 'Media';
    const isPetFriendly = route["Pet-friendly"]?.toLowerCase().includes('si');

    return (
        <div className="absolute top-[80px] bottom-[100px] left-[20px] w-[350px] bg-[#Ece5d3] text-[#36271c] shadow-2xl z-30 flex flex-col rounded-[35px] overflow-hidden border-2 border-white/40">
            {/* Header Image */}
            <div className="relative h-[220px] w-full shrink-0">
                <img
                    src={route.Fotos || `https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&q=80&w=800`}
                    alt={route.name}
                    className="w-full h-full object-cover"
                />
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 bg-[#36271c]/60 backdrop-blur-md text-white rounded-full hover:bg-[#36271c]/80 transition-colors z-20"
                >
                    <X size={20} />
                </button>
                <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-[#Ece5d3] to-transparent"></div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-5 custom-scrollbar relative z-10 -mt-8">
                {/* Headers & Tags */}
                <div>
                    <h2 className="text-2xl font-bold leading-tight mb-3 pr-8">{route.name}</h2>
                    <div className="flex flex-wrap gap-2">
                        <span className="flex items-center justify-center px-4 py-1.5 rounded-full bg-[#36271c] text-xs font-bold shadow-sm">
                            <span className={difficultyColors[difficulty] || difficultyColors['Media']}>{difficulty}</span>
                        </span>
                        <div className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#36271c] text-xs shadow-sm">
                            <MapPin size={12} className="text-gray-400" />
                            <span className="text-gray-300">{route["Región"] || 'Chile'}</span>
                        </div>
                    </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="bg-[#36271c] text-[#Ece5d3] p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-1 shadow-md">
                        <Ruler size={18} className="text-blue-400" />
                        <span className="text-[9px] uppercase tracking-widest opacity-70 font-semibold mt-1">Distancia</span>
                        <span className="text-sm font-bold">{route["Distancia"] || '--'}</span>
                    </div>
                    <div className="bg-[#36271c] text-[#Ece5d3] p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-1 shadow-md">
                        <Clock size={18} className="text-green-400" />
                        <span className="text-[9px] uppercase tracking-widest opacity-70 font-semibold mt-1">Tiempo</span>
                        <span className="text-sm font-bold">{duration}</span>
                    </div>
                    <div className="bg-[#36271c] text-[#Ece5d3] p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-1 shadow-md">
                        <TrendingUp size={18} className="text-yellow-500" />
                        <span className="text-[9px] uppercase tracking-widest opacity-70 font-semibold mt-1">Desnivel</span>
                        <span className="text-sm font-bold">{route["Desnivel"] || '--'}</span>
                    </div>
                    <div className="bg-[#36271c] text-[#Ece5d3] p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-1 shadow-md">
                        <Droplets size={18} className="text-cyan-400" />
                        <span className="text-[9px] uppercase tracking-widest opacity-70 font-semibold mt-1">Agua</span>
                        <span className="text-sm font-bold line-clamp-1">{route["Agua"] || 'No hay'}</span>
                    </div>
                </div>

                {/* Additional Details */}
                <div className="space-y-3 pt-4">
                    <h3 className="text-[11px] font-black uppercase tracking-widest text-[#36271c]/70">Detalles adicionales</h3>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm font-bold">
                            <div className="flex items-center gap-3">
                                <Accessibility size={18} className="text-[#36271c]/60" />
                                <span>Accesibilidad</span>
                            </div>
                            <span className="text-[#36271c]/80">{route["Accesibilidad"] || 'Normal'}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm font-bold">
                            <div className="flex items-center gap-3">
                                <PawPrint size={18} className="text-[#36271c]/60" />
                                <span>Mascotas</span>
                            </div>
                            <span className="text-[#36271c]/80">
                                {isPetFriendly ? 'Permitidas' : 'No permitidas'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Button Action */}
            <div className="px-6 pb-6 shrink-0 bg-[#Ece5d3] relative z-20">
                <button className="w-full bg-[#36271c] hover:bg-[#2a1d13] text-[#1BB39A] flex flex-col items-center justify-center gap-1 py-3 rounded-full transition-colors shadow-xl group">
                    <span className="bg-[#1BB39A]/10 p-2 rounded-full group-hover:bg-[#1BB39A]/20 transition-colors">
                        <Navigation size={20} strokeWidth={2.5} />
                    </span>
                    <span className="text-xs font-bold tracking-wide">Explorar</span>
                </button>
            </div>
        </div>
    );
}
