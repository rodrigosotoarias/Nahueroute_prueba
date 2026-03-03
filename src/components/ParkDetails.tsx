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

    // Auto-expand when a new park is selected
    useEffect(() => {
        setIsMinimizedMobile(false);
    }, [park]);

    return (
        <div
            className={`
                absolute z-30 flex flex-col overflow-hidden shadow-2xl transition-all duration-300 ease-in-out bg-[#Ece5d3] text-[#36271c]
                
                /* Mobile (Bottom Sheet) — borde verde parque */
                border-[3px] border-[#2D5A27]
                bottom-[80px] left-2 right-2 rounded-[35px] max-h-[75vh] h-auto
                ${isMinimizedMobile ? 'translate-y-[calc(100%-100px)] opacity-30 md:opacity-100' : 'translate-y-0 opacity-100'}
                
                /* Desktop (Floating Left Panel) — borde blanco sutil */
                md:border-2 md:border-white/40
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

            {/* Header with Image Carousel */}
            <div className="relative h-[200px] md:h-[220px] w-full shrink-0 group">
                {parkPhotos.length > 0 ? (
                    <>
                        <img
                            key={currentImageIndex}
                            src={parkPhotos[currentImageIndex]}
                            alt={`${park.nombre} - vista ${currentImageIndex + 1}`}
                            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500 animate-in fade-in zoom-in-95"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                e.currentTarget.parentElement?.querySelector('.fallback-icon')?.classList.remove('hidden');
                            }}
                        />

                        {parkPhotos.length > 1 && (
                            <>
                                <button
                                    onClick={(e) => { e.stopPropagation(); prevImage(); }}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-[#36271c]/60 hover:bg-[#36271c]/80 text-white rounded-full transition-all opacity-0 group-hover:opacity-100 z-30 backdrop-blur-md"
                                >
                                    <ChevronLeft size={24} />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); nextImage(); }}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-[#36271c]/60 hover:bg-[#36271c]/80 text-white rounded-full transition-all opacity-0 group-hover:opacity-100 z-30 backdrop-blur-md"
                                >
                                    <ChevronRight size={24} />
                                </button>

                                {/* Indicators */}
                                <div className="absolute bottom-16 left-0 right-0 flex justify-center gap-1.5 z-30">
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

                <div className="absolute inset-0 bg-gradient-to-t from-[#Ece5d3] to-transparent z-10" />

                <div className={`fallback-icon ${parkPhotos.length > 0 ? 'hidden' : ''} absolute inset-0 flex items-center justify-center text-emerald-500/20 z-0`}>
                    <Trees size={120} />
                </div>

                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 bg-[#36271c]/60 backdrop-blur-md text-white rounded-full hover:bg-[#36271c]/80 transition-colors z-20"
                >
                    <X size={20} />
                </button>

                <div className="absolute bottom-6 left-0 right-0 z-20 px-6 text-center">
                    <h1 className="text-xl md:text-2xl font-bold leading-tight text-[#36271c] drop-shadow-sm">
                        {(park.displayName || park.nombre).replace('P.N.', '').trim()}
                    </h1>
                </div>
            </div>

            {/* Content Scrollable Area */}
            <div className={`flex-1 overflow-y-auto custom-scrollbar px-6 pb-6 pt-2 space-y-5 relative z-10 ${isMinimizedMobile ? 'opacity-0 md:opacity-100' : 'opacity-100'} transition-opacity duration-300`}>

                {/* === PRIORIDAD 1: Horarios — visibles inmediatamente al abrir === */}
                {park['Horarios'] && park['Horarios'] !== 'N/A' && (
                    <div className="flex items-center gap-3 bg-[#2D5A27]/10 border border-[#2D5A27]/30 rounded-2xl px-4 py-3">
                        <div className="w-9 h-9 bg-[#2D5A27]/20 rounded-xl flex items-center justify-center shrink-0">
                            <Clock className="text-[#2D5A27]" size={18} />
                        </div>
                        <div>
                            <p className="text-[9px] uppercase tracking-widest text-[#36271c]/60 font-black">Horarios de Acceso</p>
                            <p className="text-sm font-bold text-[#36271c]">{park['Horarios']}</p>
                        </div>
                    </div>
                )}

                {/* === PRIORIDAD 2: Descripción corta === */}
                {(park['Descripción Corta'] || park['Descripción Corta'] !== '') && (
                    <p className="text-[#36271c]/80 leading-relaxed text-sm font-medium">
                        {park['Descripción Corta']}
                    </p>
                )}

                {/* === PRIORIDAD 3: Comprar Entradas === */}
                {park['Link de Entradas'] && park['Link de Entradas'] !== 'N/A' && (
                    <a
                        href={park['Link de Entradas']}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center p-4 bg-[#36271c] hover:bg-[#2a1d13] border-none rounded-3xl group transition-all shadow-md"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#1BB39A]/20 rounded-xl flex items-center justify-center text-[#1BB39A] group-hover:scale-110 transition-transform">
                                <Ticket size={20} />
                            </div>
                            <div className="text-left">
                                <p className="text-[#Ece5d3] font-bold text-sm">Comprar Entradas</p>
                                <p className="text-[#Ece5d3]/50 text-xs">PuntoTicket / ASP Ticket</p>
                            </div>
                        </div>
                    </a>
                )}

                {/* === PRIORIDAD 4: Grilla Superficie + Región === */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-[#36271c] text-[#Ece5d3] p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-1 shadow-md">
                        <Maximize2 className="text-blue-400" size={18} />
                        <span className="text-[9px] uppercase tracking-widest opacity-70 font-semibold mt-1">Superficie</span>
                        <span className="text-sm font-bold line-clamp-1">{park['Superficie (HA)'] ? `${park['Superficie (HA)']} HA` : `${park.st_area_sh?.toLocaleString()} m²`}</span>
                    </div>

                    <div className="bg-[#36271c] text-[#Ece5d3] p-4 rounded-3xl flex flex-col items-center justify-center text-center gap-1 shadow-md">
                        <Globe className="text-orange-400" size={18} />
                        <span className="text-[9px] uppercase tracking-widest opacity-70 font-semibold mt-1">Región</span>
                        <span className="text-sm font-bold line-clamp-1">{park.region || park['Ubicación']}</span>
                    </div>
                </div>

                {/* Additional details sections */}
                <div className="space-y-4 pt-2">
                    {park['Flora Clave'] && park['Flora Clave'] !== 'N/A' && (
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-[#36271c]/70 uppercase text-[10px] font-black tracking-widest">
                                <Leaf size={14} />
                                <span>Flora Clave</span>
                            </div>
                            <p className="text-[#36271c]/80 text-sm leading-relaxed font-medium">{park['Flora Clave']}</p>
                        </div>
                    )}

                    {park['Fauna Clave'] && park['Fauna Clave'] !== 'N/A' && (
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-[#36271c]/70 uppercase text-[10px] font-black tracking-widest">
                                <Bird size={14} />
                                <span>Fauna Clave</span>
                            </div>
                            <p className="text-[#36271c]/80 text-sm leading-relaxed font-medium">{park['Fauna Clave']}</p>
                        </div>
                    )}

                    {park['Campings'] && park['Campings'] !== 'N/A' && (
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-[#36271c]/70 uppercase text-[10px] font-black tracking-widest">
                                <Trees size={14} />
                                <span>Zonas de Camping</span>
                            </div>
                            <p className="text-[#36271c]/80 text-sm leading-relaxed font-medium">{park['Campings']}</p>
                        </div>
                    )}

                    {park['Contacto Local'] && park['Contacto Local'] !== 'N/A' && (
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-[#36271c]/70 uppercase text-[10px] font-black tracking-widest">
                                <Phone size={14} />
                                <span>Contacto Administrador</span>
                            </div>
                            <p className="text-[#36271c]/80 text-sm leading-relaxed font-medium">{park['Contacto Local']}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

