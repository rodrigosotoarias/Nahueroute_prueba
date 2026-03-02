import React from 'react';
import { Map as Route } from 'lucide-react';

export const RouteBuilder: React.FC = () => {
    return (
        <div className="w-full h-full flex items-center justify-center bg-slate-50">
            <div className="text-center p-8 max-w-md">
                <Route className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Arma tu ruta</h2>
                <p className="text-slate-600">
                    Aquí podrás aplicar una serie de filtros para que te recomendemos rutas
                    basadas en tus criterios.
                </p>
            </div>
        </div>
    );
};
