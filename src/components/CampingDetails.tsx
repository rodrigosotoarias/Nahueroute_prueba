import { X, Star, Phone, Navigation, ShowerHead, Droplets, Flame, MapPin, Zap, MessageSquare, Home, Info, Share2, Globe, Calendar } from 'lucide-react';
import { type Camping } from '../types';

interface CampingDetailsProps {
    camping: Camping;
    onClose: () => void;
}

export function CampingDetails({ camping, onClose }: CampingDetailsProps) {
    const name = camping.Nombre || camping.name;
    const rating = camping.Valoracion?.replace(',', '.') || camping.rating;
    const isPetFriendly = camping.Mascotas?.toLowerCase().includes('si') || camping["Pet-friendly"]?.toLowerCase().includes('si');

    return (
        <div className="absolute inset-y-0 left-0 w-full md:w-[400px] bg-gray-900 text-white shadow-2xl z-30 flex flex-col transform transition-transform duration-300 ease-in-out border-r border-white/10">
            {/* Hero Image */}
            <div className="relative h-64 w-full">
                <img
                    src={camping.Fotos || `https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&q=80&w=800`}
                    alt={name}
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

            {/* Content Swiper/Scroll */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                {/* Header Info */}
                <div>
                    <h2 className="text-3xl font-bold mb-3">{name}</h2>
                    <div className="flex flex-wrap gap-2">
                        <div className="flex items-center gap-1 bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/20">
                            <Star size={14} fill="currentColor" />
                            <span>{rating}</span>
                        </div>
                        <div className="flex items-center gap-1 bg-white/5 px-3 py-1 rounded-full text-xs text-gray-400 border border-white/5">
                            <MessageSquare size={14} />
                            <span>{camping.Reseñas || 'Sin reseñas'}</span>
                        </div>
                        <div className="flex items-center gap-1 bg-white/5 px-3 py-1 rounded-full text-xs text-emerald-500 border border-emerald-500/20">
                            <MapPin size={14} />
                            <span>{camping.Comuna || 'Patagonia'}</span>
                        </div>
                    </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex flex-col gap-1">
                        <Home size={18} className="text-blue-400" />
                        <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Tipo</span>
                        <span className="text-xs font-semibold line-clamp-1">{camping["Tipo (libre/refugio/camping organizado)"] || 'Camping'}</span>
                    </div>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex flex-col gap-1">
                        <Zap size={18} className="text-yellow-500" />
                        <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Electricidad</span>
                        <span className="text-xs font-semibold">{camping.Electricidad || 'No'}</span>
                    </div>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex flex-col gap-1">
                        <Calendar size={18} className="text-purple-400" />
                        <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Estado</span>
                        <span className="text-xs font-semibold">{camping.Estado || 'Abierto'}</span>
                    </div>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex flex-col gap-1">
                        <Globe size={18} className="text-emerald-400" />
                        <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Sitio Web</span>
                        <span className="text-xs font-semibold line-clamp-1">
                            {camping.Web && camping.Web !== 'No' ? (
                                <a href={camping.Web.startsWith('http') ? camping.Web : `https://${camping.Web}`} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 underline transition-colors">Ver web</a>
                            ) : 'No disponible'}
                        </span>
                    </div>
                </div>

                {/* Amenities */}
                <div>
                    <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider mb-3">Servicios Disponibles</h3>
                    <div className="grid grid-cols-4 gap-2">
                        <div className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-colors ${camping.Agua?.includes('Si') ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/5 text-gray-600 opacity-40'}`}>
                            <Droplets size={20} />
                            <span className="text-[8px] uppercase font-bold text-center">Agua</span>
                        </div>
                        <div className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-colors ${camping["Ducha (Agua Caliente)"]?.includes('Si') ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/5 text-gray-600 opacity-40'}`}>
                            <ShowerHead size={20} />
                            <span className="text-[8px] uppercase font-bold text-center">Ducha C.</span>
                        </div>
                        <div className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-colors ${isPetFriendly ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/5 text-gray-600 opacity-40'}`}>
                            <Flame size={20} />
                            <span className="text-[8px] uppercase font-bold text-center">Mascotas</span>
                        </div>
                        <div className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-colors ${camping.Electricidad?.includes('Si') ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/5 text-gray-600 opacity-40'}`}>
                            <Zap size={20} />
                            <span className="text-[8px] uppercase font-bold text-center">Electricidad</span>
                        </div>
                    </div>
                </div>

                {/* Costs/Contact Message */}
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl flex gap-3">
                    <Info size={20} className="text-emerald-500 shrink-0" />
                    <div>
                        <p className="text-xs text-gray-200 font-bold mb-1">Nota del Administrador</p>
                        <p className="text-[10px] text-gray-400 leading-relaxed">
                            {camping.Costo ? `Valor por noche: ${camping.Costo}. ` : ''}
                            Este lugar se encuentra en la región de <span className="text-gray-200 font-bold">{camping.Región}</span>.
                            Usa el botón de WhatsApp o teléfono para confirmar disponibilidad.
                        </p>
                    </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-4 gap-3 pt-4 pb-8">
                    <button className="flex flex-col items-center justify-center gap-2 p-4 bg-emerald-600 hover:bg-emerald-500 transition-colors rounded-2xl col-span-2 group">
                        <Navigation size={22} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                        <span className="font-bold text-xs uppercase tracking-tight">Cómo llegar</span>
                    </button>
                    <a
                        href={camping.Telefono ? `tel:${camping.Telefono}` : '#'}
                        className={`flex flex-col items-center justify-center p-4 rounded-2xl transition-all ${camping.Telefono ? 'bg-white/5 hover:bg-white/10 text-white cursor-pointer' : 'bg-white/5 text-gray-600 cursor-not-allowed'}`}
                        title="Llamar"
                    >
                        <Phone size={22} />
                    </a>
                    <button
                        className="flex flex-col items-center justify-center p-4 bg-white/5 hover:bg-white/10 transition-all rounded-2xl group"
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
