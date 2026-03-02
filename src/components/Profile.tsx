import React from 'react';
import { User } from 'lucide-react';

export const Profile: React.FC = () => {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 p-6">
            <div className="w-24 h-24 bg-slate-200 rounded-full flex items-center justify-center mb-4">
                <User className="w-12 h-12 text-slate-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Tu Perfil</h2>
            <p className="text-slate-500 mb-8">Aventurero Principiante</p>

            <div className="bg-white rounded-xl shadow-sm p-6 w-full max-w-sm border border-slate-100 space-y-4">
                <div>
                    <span className="text-xs text-slate-400 block uppercase tracking-wider font-semibold">Distancia Recorrida</span>
                    <span className="text-lg font-medium text-slate-700">0 km</span>
                </div>
                <div>
                    <span className="text-xs text-slate-400 block uppercase tracking-wider font-semibold">Biografía</span>
                    <span className="text-sm text-slate-600 block mt-1">
                        "Aún no has escrito nada sobre ti."
                    </span>
                </div>
                <div className="pt-2 flex justify-between">
                    <div className="text-center">
                        <span className="text-emerald-600 font-bold block text-xl">0</span>
                        <span className="text-xs text-slate-500">Reseñas</span>
                    </div>
                    <div className="text-center">
                        <span className="text-emerald-600 font-bold block text-xl">0</span>
                        <span className="text-xs text-slate-500">Rutas Creadas</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
