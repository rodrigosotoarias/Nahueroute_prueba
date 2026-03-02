import { X, Trees, Maximize2, Globe, Clock, Phone, Ticket, Leaf, Bird, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

interface ParkDetailsProps {
    park: any;
    onClose: () => void;
}

export function ParkDetails({ park, onClose }: ParkDetailsProps) {
    if (!park) return null;

    const [parkPhotos, setParkPhotos] = useState<string[]>([]);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
        const fetchPhoto = async () => {
            const { data, error } = await supabase
                .from('Areas_protegidas_fotos')
                .select('foto_url')
                .eq('area_id', park.id);

            if (!error && data && data.length > 0) {
                setParkPhotos(data.map(item => item.foto_url));
            }
        };

        fetchPhoto();
    }, [park]);

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % parkPhotos.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + parkPhotos.length) % parkPhotos.length);
    };


    return (
        <div className="absolute inset-y-0 left-0 w-full md:w-[450px] bg-zinc-900/95 backdrop-blur-3xl shadow-2xl z-30 flex flex-col transition-all duration-300 ease-in-out border-r border-white/10">
            {/* Header with Image Carousel */}
            <div className="relative h-80 bg-zinc-800 flex flex-col justify-end overflow-hidden group">
                {parkPhotos.length > 0 ? (
                    <>
                        <img
                            key={currentImageIndex}
                            src={parkPhotos[currentImageIndex]}
                            alt={`${park.nombre} - vista ${currentImageIndex + 1}`}
                            className="absolute inset-0 w-full h-full object-cover opacity-60 transition-opacity duration-500 animate-in fade-in zoom-in-95"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement?.querySelector('.fallback-icon')?.classList.remove('hidden');
                            }}
                        />

                        {parkPhotos.length > 1 && (
                            <>
                                <button
                                    onClick={(e) => { e.stopPropagation(); prevImage(); }}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/40 hover:bg-black/80 text-white rounded-full transition-all opacity-0 group-hover:opacity-100 z-30 backdrop-blur-md border border-white/10"
                                >
                                    <ChevronLeft size={24} />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); nextImage(); }}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/40 hover:bg-black/80 text-white rounded-full transition-all opacity-0 group-hover:opacity-100 z-30 backdrop-blur-md border border-white/10"
                                >
                                    <ChevronRight size={24} />
                                </button>

                                {/* Indicators */}
                                <div className="absolute bottom-32 left-0 right-0 flex justify-center gap-1.5 z-30">
                                    {parkPhotos.map((_, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setCurrentImageIndex(idx)}
                                            className={`w-1.5 h-1.5 rounded-full transition-all ${idx === currentImageIndex ? 'bg-white w-4' : 'bg-white/40 hover:bg-white/60'}`}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </>
                ) : null}

                <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/60 to-transparent z-10" />

                <div className={`fallback-icon ${parkPhotos.length > 0 ? 'hidden' : ''} absolute inset-0 flex items-center justify-center text-emerald-500/20 z-0`}>
                    <Trees size={120} />
                </div>

                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2.5 bg-black/40 backdrop-blur-md hover:bg-black/60 text-white rounded-full transition-all z-20 border border-white/10 hover:scale-105"
                >
                    <X size={20} />
                </button>

                <div className="relative z-20 p-8 pb-6 flex flex-col items-center text-center">
                    <h1 className="text-4xl font-black text-white leading-tight filter drop-shadow-md">
                        {(park.displayName || park.nombre).replace('P.N.', '').trim()}
                    </h1>
                </div>
            </div>

            {/* Content Scrollable Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-8 pt-4 space-y-8">

                {/* Short Description */}
                {(park['Descripción Corta'] || park['Descripción Corta'] !== '') && (
                    <p className="text-white/80 leading-relaxed text-[15px] font-medium">
                        {park['Descripción Corta']}
                    </p>
                )}

                {/* Main Action Links */}
                {park['Link de Entradas'] && park['Link de Entradas'] !== 'N/A' && (
                    <a
                        href={park['Link de Entradas']}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center p-4 bg-gradient-to-r from-emerald-500/20 to-emerald-500/5 hover:from-emerald-500/30 hover:to-emerald-500/10 border border-emerald-500/30 rounded-2xl group transition-all"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform">
                                <Ticket size={20} />
                            </div>
                            <div className="text-center">
                                <p className="text-emerald-400 font-bold text-sm">Comprar Entradas</p>
                                <p className="text-white/50 text-xs">PuntoTicket / ASP Ticket</p>
                            </div>
                        </div>
                    </a>
                )}

                {/* Informative Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2 hover:bg-white/[0.05] transition-colors flex flex-col items-center text-center">
                        <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                            <Maximize2 className="text-blue-500" size={16} />
                        </div>
                        <div>
                            <p className="text-[10px] text-white/40 font-bold uppercase tracking-tight">Superficie</p>
                            <p className="text-sm font-bold text-white line-clamp-2">{park['Superficie (HA)'] ? `${park['Superficie (HA)']} HA` : `${park.st_area_sh?.toLocaleString()} m²`}</p>
                        </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 space-y-2 hover:bg-white/[0.05] transition-colors flex flex-col items-center text-center">
                        <div className="w-8 h-8 bg-orange-500/10 rounded-lg flex items-center justify-center">
                            <Globe className="text-orange-500" size={16} />
                        </div>
                        <div>
                            <p className="text-[10px] text-white/40 font-bold uppercase tracking-tight">Región</p>
                            <p className="text-sm font-bold text-white line-clamp-2">{park.region || park['Ubicación']}</p>
                        </div>
                    </div>

                    {park['Horarios'] && park['Horarios'] !== 'N/A' && (
                        <div className="col-span-2 p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex flex-col gap-2 items-center text-center">
                            <div className="w-10 h-10 bg-blue-500/10 flex-shrink-0 rounded-xl flex items-center justify-center">
                                <Clock className="text-blue-400" size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] text-white/40 font-bold uppercase tracking-tight">Horarios de Acceso</p>
                                <p className="text-sm font-medium text-white/90">{park['Horarios']}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Additional details sections */}
                <div className="space-y-6 text-center">
                    {park['Flora Clave'] && park['Flora Clave'] !== 'N/A' && (
                        <div className="flex flex-col items-center">
                            <div className="flex items-center gap-2 mb-2 text-emerald-400/80 uppercase text-[11px] font-black tracking-widest">
                                <Leaf size={14} />
                                <span>Flora Clave</span>
                            </div>
                            <p className="text-white/70 text-sm leading-relaxed max-w-sm">{park['Flora Clave']}</p>
                        </div>
                    )}

                    {park['Fauna Clave'] && park['Fauna Clave'] !== 'N/A' && (
                        <div className="flex flex-col items-center">
                            <div className="flex items-center gap-2 mb-2 text-orange-400/80 uppercase text-[11px] font-black tracking-widest">
                                <Bird size={14} />
                                <span>Fauna Clave</span>
                            </div>
                            <p className="text-white/70 text-sm leading-relaxed max-w-sm">{park['Fauna Clave']}</p>
                        </div>
                    )}

                    {park['Campings'] && park['Campings'] !== 'N/A' && (
                        <div className="flex flex-col items-center">
                            <div className="flex items-center gap-2 mb-2 text-purple-400/80 uppercase text-[11px] font-black tracking-widest">
                                <Trees size={14} />
                                <span>Zonas de Camping</span>
                            </div>
                            <p className="text-white/70 text-sm leading-relaxed max-w-sm">{park['Campings']}</p>
                        </div>
                    )}

                    {park['Contacto Local'] && park['Contacto Local'] !== 'N/A' && (
                        <div className="flex flex-col items-center">
                            <div className="flex items-center gap-2 mb-2 text-blue-400/80 uppercase text-[11px] font-black tracking-widest">
                                <Phone size={14} />
                                <span>Contacto Administrador</span>
                            </div>
                            <p className="text-white/70 text-sm leading-relaxed max-w-sm">{park['Contacto Local']}</p>
                        </div>
                    )}
                </div>

                <div className="pb-8"></div>
            </div>
        </div>
    );
}

