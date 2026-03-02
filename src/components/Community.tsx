import React from 'react';
import { Users } from 'lucide-react';

export const Community: React.FC = () => {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 p-6">
            <div className="w-20 h-20 bg-emerald-100 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                <Users className="w-10 h-10 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Comunidad</h2>
            <p className="text-slate-600 text-center max-w-sm mb-8">
                Conéctate con otros aventureros, descubre reseñas recientes, el ranking semanal
                y las actividades destacadas del mes.
            </p>

            <div className="w-full max-w-md space-y-3">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                    <span className="font-medium text-slate-700">Reseñas recientes</span>
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full font-bold">NUEVO</span>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                    <span className="font-medium text-slate-700">Ranking semanal</span>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                    <span className="font-medium text-slate-700">Destacados del mes</span>
                </div>
            </div>
        </div>
    );
};
