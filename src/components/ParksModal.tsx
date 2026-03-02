import { useState, useMemo } from 'react';
import { X, Search, Trees } from 'lucide-react';

interface ParksModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectArea: (area: any) => void;
    protectedAreas: any[];
}

type Category = 'Parque' | 'Reserva' | 'Monumento';

export function ParksModal({ isOpen, onClose, onSelectArea, protectedAreas }: ParksModalProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState<Category>('Parque');
    const [showWelcome, setShowWelcome] = useState(true);

    const getParkImage = (name: string) => {
        if (!name) return null;
        const cleanName = name.replace('P.N.', '').trim().toLowerCase();

        // Mapeo exacto de los nombres de los archivos subidos por el usuario
        const mapped: Record<string, string> = {
            'conguillío': 'PN Conguillio.png',
            'lauca': 'PN Lauca.png',
            'villarrica': 'PN VIllarica.png',
            'laguna del laja': 'PN Laja.png',
            'radal siete tazas': 'PN Radal 7 Tazas.png',
            'puyehue': 'PN Puyehue.png'
        };

        return `/emblemas/${mapped[cleanName] || `PN ${name.replace('P.N.', '').trim()}.png`}`;
    };

    const categories: { id: Category; label: string }[] = [
        { id: 'Parque', label: 'Parques' },
        { id: 'Reserva', label: 'Reservas' },
        { id: 'Monumento', label: 'Monumentos' }
    ];

    const processedAreas = useMemo(() => {
        return protectedAreas.map(area => ({
            ...area,
            displayName: area.nombre.replace(/^(P\.N\.|R\.N\.|M\.N\.)\s*/i, '').trim(),
            imageUrl: `/park_images/${area.nombre.replace(/[^a-zA-Z]/g, '').toLowerCase()}.jpg` // placeholder for future
        }));
    }, [protectedAreas]);

    const filteredAreas = useMemo(() => {
        let list = processedAreas.filter(area => {
            if (!area.tipo_snasp) return false;
            const tipo = area.tipo_snasp.toLowerCase();
            const cat = activeCategory.toLowerCase();
            return tipo.includes(cat);
        });
        if (searchQuery.trim()) {
            list = list.filter(area =>
                area.displayName.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        return list;
    }, [searchQuery, processedAreas, activeCategory]);

    if (!isOpen) return null;

    const handleClose = () => {
        setShowWelcome(true); // reset for next time
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                onClick={handleClose}
            />

            {/* Modal Content */}
            <div className={`relative w-full max-w-md bg-zinc-900 rounded-[32px] overflow-hidden shadow-2xl border border-white/10 animate-in fade-in zoom-in-95 duration-300 flex flex-col ${showWelcome ? 'h-auto' : 'max-h-[90vh] h-[80vh]'}`}>

                {/* Close Button - always visible */}
                <button
                    onClick={handleClose}
                    className="absolute top-6 right-6 p-2 bg-black/20 hover:bg-white/10 rounded-full transition-colors z-10"
                >
                    <X className="text-white/80 hover:text-white" size={20} />
                </button>

                {showWelcome ? (
                    /* Welcome Screen */
                    <div className="flex flex-col items-center justify-center p-8 pt-12 text-center">
                        <h2 className="text-2xl font-black text-white mb-4 tracking-tight">Bienvenido al Visor de Áreas Silvestres</h2>

                        <p className="text-white/70 text-sm leading-relaxed mb-8 max-w-[280px]">
                            Explora la magia y la belleza de la naturaleza. Aquí podrás encontrar y navegar interactivamente por los distintos Parques, Reservas y Monumentos Nacionales, descubriendo los campings y rutas que albergan en su interior.
                        </p>

                        <div className="w-64 h-64 mb-8 flex items-center justify-center animate-in fade-in slide-in-from-bottom-4 duration-700 drop-shadow-[0_20px_35px_rgba(5,150,105,0.4)]">
                            <img src="/pudu_transparent.png" alt="Emblema Pudu" className="w-full h-full object-contain filter hover:scale-105 transition-transform" />
                        </div>

                        <button
                            onClick={() => setShowWelcome(false)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-8 rounded-full shadow-[0_0_20px_rgba(5,150,105,0.4)] transition-all transform hover:-translate-y-1 w-full"
                        >
                            Comenzar a Explorar
                        </button>
                    </div>
                ) : (
                    /* Parks Viewer */
                    <>
                        <div className="p-6 pb-0 pt-10">
                            <h2 className="text-xl font-bold text-white mb-6">Explorar Áreas</h2>

                            {/* Category Tabs */}
                            <div className="flex gap-2 mb-6 p-1 bg-white/5 rounded-2xl border border-white/5">
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        onClick={() => setActiveCategory(cat.id)}
                                        className={`flex-1 py-1.5 px-4 rounded-xl text-xs font-bold transition-all ${activeCategory === cat.id
                                            ? 'bg-emerald-600 text-white shadow-lg'
                                            : 'text-white/40 hover:text-white/60 hover:bg-white/5'
                                            }`}
                                    >
                                        {cat.label}
                                    </button>
                                ))}
                            </div>

                            {/* Search Bar */}
                            <div className="relative mb-6">
                                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                                    <Search className="text-white/30" size={18} />
                                </div>
                                <input
                                    type="text"
                                    placeholder={`Buscar ${activeCategory.toLowerCase()}...`}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-sm"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Content Section - Scrollable Grid */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 pb-6 pt-2">
                            {filteredAreas.length > 0 ? (
                                <div className="grid grid-cols-2 gap-x-4 gap-y-6">
                                    {filteredAreas.map((area) => (
                                        <button
                                            key={area.id}
                                            onClick={() => {
                                                handleClose(); // Cerrar el modal para ver el mapa
                                                onSelectArea(area);
                                            }}
                                            className="flex flex-col items-center group w-full p-3 rounded-2xl hover:bg-white/5 transition-colors"
                                        >
                                            <div className="w-28 h-28 rounded-[2rem] overflow-hidden border-2 border-emerald-900/50 mb-4 transition-transform group-hover:scale-105 shadow-[0_10px_30px_-10px_rgba(5,150,105,0.4)] relative flex-shrink-0 flex items-center justify-center p-3 bg-zinc-800/50">
                                                <img
                                                    src={getParkImage(area.nombre) || undefined}
                                                    alt={area.displayName}
                                                    className="w-full h-full object-contain filter drop-shadow-lg"
                                                    onError={(e) => {
                                                        e.currentTarget.style.display = 'none';
                                                        e.currentTarget.parentElement?.querySelector('.fallback')?.classList.remove('hidden');
                                                    }}
                                                />
                                                <div className="fallback hidden absolute inset-0 flex items-center justify-center group-hover:bg-emerald-800/20 transition-colors">
                                                    <Trees className="text-emerald-500/40" size={40} />
                                                </div>
                                            </div>
                                            <span className="text-white/50 text-[10px] font-semibold uppercase tracking-wider mb-1">
                                                Parque Nacional
                                            </span>
                                            <span className="text-white font-bold text-sm text-center leading-tight">
                                                {area.displayName}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-12 text-center">
                                    <Trees className="text-white/10 mx-auto mb-3" size={48} />
                                    <p className="text-white/40 text-sm">No se encontraron {activeCategory.toLowerCase()}s</p>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
