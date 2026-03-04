import { X, Star, Phone, Navigation, ShowerHead, Droplets, Flame, MapPin, Zap, MessageSquare, Home, Info, Share2, Globe, Calendar, Trees } from 'lucide-react';
import { useState, useEffect } from 'react';
import { type Camping } from '../types';

interface CampingDetailsProps {
    camping: Camping;
    onClose: () => void;
    onBackToPark?: () => void;  // si el camping está dentro de un parque seleccionado
}

export function CampingDetails({ camping, onClose, onBackToPark }: CampingDetailsProps) {
    const name = camping.Nombre || camping.name;
    const rating = camping.Valoracion?.replace(',', '.') || camping.rating;
    const isPetFriendly = camping.Mascotas?.toLowerCase().includes('si') || camping["Pet-friendly"]?.toLowerCase().includes('si');

    // Mobile swipe states
    const [isMinimizedMobile, setIsMinimizedMobile] = useState(false);
    const [touchStartY, setTouchStartY] = useState(0);

    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchStartY(e.touches[0].clientY);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        const currentY = e.touches[0].clientY;
        const diff = currentY - touchStartY;

        if (diff > 50) {
            setIsMinimizedMobile(true);
        } else if (diff < -50) {
            setIsMinimizedMobile(false);
        }
    };

    // Auto-expand when a new camping is selected
    useEffect(() => {
        setIsMinimizedMobile(false);
    }, [camping]);

    return (
        <div
            className={`
                absolute z-30 flex flex-col overflow-hidden shadow-2xl transition-all duration-300 ease-in-out bg-[#Ece5d3] text-[#36271c] border-2 border-white/40
                
                /* Mobile (Bottom Sheet) */
                bottom-[80px] left-2 right-2 rounded-[35px] max-h-[75vh] h-auto
                ${isMinimizedMobile ? 'translate-y-[calc(100%-100px)] opacity-30 md:opacity-100' : 'translate-y-0 opacity-100'}
                
                /* Desktop (Floating Left Panel) */
                md:top-6 md:bottom-[120px] md:left-[20px] md:right-auto md:w-[350px] md:max-h-none md:h-auto 
                md:translate-y-0
            `}
        >
            {/* Drag Handle (Mobile Only) */}
            <div
                className="w-full flex justify-center pt-3 pb-2 md:hidden absolute top-0 z-50 cursor-grab active:cursor-grabbing"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onClick={() => setIsMinimizedMobile(!isMinimizedMobile)}
            >
                <div className="w-12 h-1.5 bg-white/80 rounded-full shadow-sm" />
            </div>

            {/* Hero Image */}
            <div className="relative h-[200px] md:h-[220px] w-full shrink-0">
                <img
                    src={camping.Fotos || `https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&q=80&w=800`}
                    alt={name}
                    className="w-full h-full object-cover"
                />
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 bg-[#36271c]/60 backdrop-blur-md text-white rounded-full hover:bg-[#36271c]/80 transition-colors z-20"
                >
                    <X size={20} />
                </button>
                {/* Botón volver al parque — solo si el camping está dentro de un parque */}
                {onBackToPark && (
                    <button
                        onClick={onBackToPark}
                        className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-2 bg-[#1BB39A]/90 backdrop-blur-md text-white rounded-full hover:bg-[#1BB39A] transition-colors z-20 text-xs font-bold shadow-lg"
                        title="Volver al parque nacional"
                    >
                        <Trees size={14} />
                        <span>Volver al parque</span>
                    </button>
                )}
                <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-[#Ece5d3] to-transparent"></div>
            </div>

            {/* Content Swiper/Scroll */}
            <div className={`flex-1 overflow-y-auto px-6 pb-6 space-y-5 custom-scrollbar relative z-10 -mt-8 ${isMinimizedMobile ? 'opacity-0 md:opacity-100' : 'opacity-100'} transition-opacity duration-300`}>
                {/* Header Info */}
                <div>
                    <h2 className="text-2xl font-bold leading-tight mb-3 pr-8">{name}</h2>
                    <div className="flex flex-wrap gap-2">
                        <div className="flex items-center gap-1 bg-[#36271c] text-emerald-400 px-3 py-1.5 rounded-full text-xs font-bold shadow-sm">
                            <Star size={14} fill="currentColor" />
                            <span>{rating}</span>
                        </div>
                        <div className="flex items-center gap-1 bg-[#36271c] text-gray-300 px-3 py-1.5 rounded-full text-xs shadow-sm">
                            <MessageSquare size={14} className="text-gray-400" />
                            <span>{camping.Reseñas || 'Sin reseñas'}</span>
                        </div>
                        <div className="flex items-center gap-1 bg-[#36271c] px-3 py-1.5 rounded-full text-xs text-emerald-400 shadow-sm">
                            <MapPin size={14} />
                            <span>{camping.Comuna || 'Patagonia'}</span>
                        </div>
                    </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="bg-[#36271c] text-[#Ece5d3] p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-1 shadow-md">
                        <Home size={18} className="text-blue-400" />
                        <span className="text-[9px] uppercase tracking-widest opacity-70 font-semibold mt-1">Tipo</span>
                        <span className="text-sm font-bold line-clamp-1">{camping["Tipo (libre/refugio/camping organizado)"] || 'Camping'}</span>
                    </div>
                    <div className="bg-[#36271c] text-[#Ece5d3] p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-1 shadow-md">
                        <Zap size={18} className="text-yellow-500" />
                        <span className="text-[9px] uppercase tracking-widest opacity-70 font-semibold mt-1">Electricidad</span>
                        <span className="text-sm font-bold">{camping.Electricidad || 'No'}</span>
                    </div>
                    <div className="bg-[#36271c] text-[#Ece5d3] p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-1 shadow-md">
                        <Calendar size={18} className="text-purple-400" />
                        <span className="text-[9px] uppercase tracking-widest opacity-70 font-semibold mt-1">Estado</span>
                        <span className="text-sm font-bold">{camping.Estado || 'Abierto'}</span>
                    </div>
                    <div className="bg-[#36271c] text-[#Ece5d3] p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-1 shadow-md">
                        <Globe size={18} className="text-emerald-400" />
                        <span className="text-[9px] uppercase tracking-widest opacity-70 font-semibold mt-1">Sitio Web</span>
                        <span className="text-sm font-bold line-clamp-1">
                            {camping.Web && camping.Web !== 'No' ? (
                                <a href={camping.Web.startsWith('http') ? camping.Web : `https://${camping.Web}`} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 underline transition-colors">Ver web</a>
                            ) : 'No disponible'}
                        </span>
                    </div>
                </div>

                {/* Amenities */}
                <div className="pt-2">
                    <h3 className="text-[11px] font-black uppercase tracking-widest text-[#36271c]/70 mb-3">Servicios Disponibles</h3>
                    <div className="grid grid-cols-4 gap-2">
                        <div className={`flex flex-col items-center justify-center gap-1 p-3 rounded-2xl transition-colors shadow-sm ${camping.Agua?.includes('Si') ? 'bg-[#36271c] text-emerald-400' : 'bg-[#e0d6c3] border-2 border-white/20 text-[#36271c]/40'}`}>
                            <Droplets size={20} />
                            <span className="text-[8px] uppercase font-bold text-center mt-1">Agua</span>
                        </div>
                        <div className={`flex flex-col items-center justify-center gap-1 p-3 rounded-2xl transition-colors shadow-sm ${camping["Ducha (Agua Caliente)"]?.includes('Si') ? 'bg-[#36271c] text-emerald-400' : 'bg-[#e0d6c3] border-2 border-white/20 text-[#36271c]/40'}`}>
                            <ShowerHead size={20} />
                            <span className="text-[8px] uppercase font-bold text-center mt-1">Ducha C.</span>
                        </div>
                        <div className={`flex flex-col items-center justify-center gap-1 p-3 rounded-2xl transition-colors shadow-sm ${isPetFriendly ? 'bg-[#36271c] text-emerald-400' : 'bg-[#e0d6c3] border-2 border-white/20 text-[#36271c]/40'}`}>
                            <Flame size={20} />
                            <span className="text-[8px] uppercase font-bold text-center mt-1">Mascotas</span>
                        </div>
                        <div className={`flex flex-col items-center justify-center gap-1 p-3 rounded-2xl transition-colors shadow-sm ${camping.Electricidad?.includes('Si') ? 'bg-[#36271c] text-emerald-400' : 'bg-[#e0d6c3] border-2 border-white/20 text-[#36271c]/40'}`}>
                            <Zap size={20} />
                            <span className="text-[8px] uppercase font-bold text-center mt-1">Electricidad</span>
                        </div>
                    </div>
                </div>

                {/* Costs/Contact Message */}
                <div className="bg-emerald-500/10 border-2 border-emerald-500/20 p-4 rounded-3xl flex gap-3 shadow-sm">
                    <Info size={20} className="text-emerald-600 shrink-0" />
                    <div>
                        <p className="text-xs text-[#36271c] font-bold mb-1">Nota del Administrador</p>
                        <p className="text-[10px] text-[#36271c]/70 leading-relaxed font-medium">
                            {camping.Costo ? `Valor por noche: ${camping.Costo}. ` : ''}
                            Este lugar se encuentra en la región de <span className="text-[#36271c] font-bold">{camping.Región}</span>.
                            Usa el botón de WhatsApp o teléfono para confirmar disponibilidad.
                        </p>
                    </div>
                </div>
            </div>

            {/* Bottom Form Actions */}
            <div className={`px-6 pb-6 shrink-0 bg-[#Ece5d3] relative z-20 ${isMinimizedMobile ? 'hidden md:block' : 'block'}`}>
                <div className="grid grid-cols-4 gap-3">
                    <button className="col-span-2 bg-[#36271c] hover:bg-[#2a1d13] text-[#1BB39A] flex flex-col items-center justify-center gap-1 py-3 rounded-full transition-colors shadow-xl group">
                        <span className="bg-[#1BB39A]/10 p-2 rounded-full group-hover:bg-[#1BB39A]/20 transition-colors">
                            <Navigation size={20} strokeWidth={2.5} />
                        </span>
                        <span className="text-xs font-bold tracking-wide">Cómo llegar</span>
                    </button>
                    <a
                        href={camping.Telefono ? `tel:${camping.Telefono}` : '#'}
                        className={`flex flex-col items-center justify-center py-3 rounded-full shadow-xl transition-all ${camping.Telefono ? 'bg-[#36271c] hover:bg-[#2a1d13] text-[#Ece5d3]' : 'bg-[#e0d6c3] text-[#36271c]/40 cursor-not-allowed'}`}
                        title="Llamar"
                    >
                        <Phone size={22} />
                    </a>
                    <button
                        className="flex flex-col items-center justify-center py-3 rounded-full bg-[#36271c] hover:bg-[#2a1d13] text-[#Ece5d3] shadow-xl transition-all group"
                        onClick={() => {
                            if (navigator.share) {
                                navigator.share({ title: name, text: `Mira este camping en Nahueroute: ${name}`, url: window.location.href });
                            }
                        }}
                    >
                        <Share2 size={22} className="group-hover:rotate-12 transition-transform" />
                    </button>
                </div>
            </div>
        </div>
    );
}
