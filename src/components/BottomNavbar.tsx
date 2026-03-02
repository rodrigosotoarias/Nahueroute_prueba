import React from 'react';
import { Compass, Map as Route, Bookmark, User, Users } from 'lucide-react';

export type TabId = 'explorar' | 'arma-tu-ruta' | 'guardados' | 'perfil' | 'comunidad';

interface BottomNavbarProps {
    activeTab: TabId;
    onChangeTab: (tab: TabId) => void;
}

export const BottomNavbar: React.FC<BottomNavbarProps> = ({ activeTab, onChangeTab }) => {
    const tabs = [
        { id: 'explorar', label: 'Explorar', icon: Compass },
        { id: 'arma-tu-ruta', label: 'Arma tu ruta', icon: Route },
        { id: 'guardados', label: 'Guardados', icon: Bookmark },
        { id: 'perfil', label: 'Perfil', icon: User },
        { id: 'comunidad', label: 'Comunidad', icon: Users },
    ] as const;

    return (
        <div className="mx-4 mb-6 h-[72px] bg-[#1a130f]/85 backdrop-blur-xl border border-[#2a1e16] rounded-full flex justify-around items-center px-2 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
            {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                    <button
                        key={tab.id}
                        onClick={() => onChangeTab(tab.id as TabId)}
                        className={`relative flex flex-col items-center justify-center w-full h-full rounded-full transition-all duration-300 ${isActive ? 'text-[#26a69a]' : 'text-[#d2c2b3]/70 hover:text-[#d2c2b3] hover:bg-[#2a1e16]/50'
                            }`}
                    >
                        {isActive && (
                            <div className="absolute inset-x-2 inset-y-1.5 bg-[#2a1e16]/80 rounded-full border border-[#2a1e16] shadow-inner pointer-events-none" />
                        )}
                        <Icon className={`w-6 h-6 mb-1 relative z-10 ${isActive ? 'fill-[#26a69a]/20' : ''}`} strokeWidth={isActive ? 2.5 : 2} />
                        <span className="text-[10px] font-medium w-full text-center relative z-10 tracking-wide">
                            {tab.label}
                        </span>
                    </button>
                );
            })}
        </div>
    );
};
