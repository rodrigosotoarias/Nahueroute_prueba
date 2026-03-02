import React from 'react';
import { Bookmark } from 'lucide-react';

export const SavedItems: React.FC = () => {
    return (
        <div className="w-full h-full flex items-center justify-center bg-slate-50">
            <div className="text-center p-8 max-w-md">
                <Bookmark className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Tus Guardados</h2>
                <p className="text-slate-600">
                    Aquí podrás ver tus rutas guardadas, campings favoritos y las rutas
                    completadas (tus estampillas de expedición).
                </p>
            </div>
        </div>
    );
};
