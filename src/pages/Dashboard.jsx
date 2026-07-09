// src/pages/Dashboard.jsx
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Taskbar from '../components/Taskbar';
import Window from '../components/Window';
import { BookOpen, UserCheck, UserX, Utensils, Brush, BarChart2 } from 'lucide-react';

import Reservations from './Reservations';
import CheckIn from './CheckIn';
import CheckOut from './CheckOut';
import Restaurant from './Restaurant';
import Housekeeping from './Housekeeping';
import Reports from './Reports';

const APP_LIST = [
  { id: 'reservations', title: 'Reservaciones', icon: BookOpen, color: 'text-sky-400 bg-sky-500/10 border-sky-500/20', component: Reservations, roles: ['gerente', 'recepcion', 'reservaciones'] },
  { id: 'checkin', title: 'Registro Entrada (Check-In)', icon: UserCheck, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', component: CheckIn, roles: ['gerente', 'recepcion'] },
  { id: 'checkout', title: 'Registro Salida (Check-Out)', icon: UserX, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20', component: CheckOut, roles: ['gerente', 'recepcion'] },
  { id: 'restaurant', title: 'Restaurante', icon: Utensils, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', component: Restaurant, roles: ['gerente', 'restaurante'] },
  { id: 'housekeeping', title: 'Mantenimiento & Minibar', icon: Brush, color: 'text-teal-400 bg-teal-500/10 border-teal-500/20', component: Housekeeping, roles: ['gerente', 'operativo'] },
  { id: 'reports', title: 'Reportes y Facturas', icon: BarChart2, color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20', component: Reports, roles: ['gerente', 'recepcion', 'reservaciones'] },
];

export default function Dashboard() {
  const { userRole } = useAuth();
  const [activeApp, setActiveApp] = useState(null);

  const toggleApp = (appId) => {
    // Si la aplicación cliqueada ya está abierta, la cierra. Si no, la abre cerrando la anterior.
    setActiveApp(prev => prev === appId ? null : appId);
  };

  const allowedApps = APP_LIST.filter(app => app.roles.includes(userRole));
  const currentOpenApp = allowedApps.find(app => app.id === activeApp);

  return (
    <div className="w-screen h-screen relative select-none">
      {/* Iconos de Escritorio */}
      <div className="relative w-screen h-[calc(100vh-80px)] p-6 flex flex-col flex-wrap content-start gap-5 overflow-hidden">
        {allowedApps.map(app => (
          <div 
            key={app.id} 
            className="w-[95px] h-[105px] flex flex-col items-center justify-center text-center rounded-xl cursor-pointer border border-transparent hover:bg-white/10 hover:border-white/15 hover:backdrop-blur-sm transition-all duration-300 p-2 group"
            onClick={() => toggleApp(app.id)}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center border mb-2.5 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg ${
              activeApp === app.id ? 'ring-2 ring-sky-500 border-transparent bg-sky-500/20' : app.color
            }`}>
              <app.icon className="w-6 h-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]" />
            </div>
            
            <span className="text-[11px] font-semibold text-white/95 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] leading-snug">
              {app.title}
            </span>
          </div>
        ))}
      </div>

      {/* Renderizado de una única ventana activa a la vez */}
      {currentOpenApp && (
        <Window 
          key={currentOpenApp.id} 
          title={currentOpenApp.title} 
          icon={currentOpenApp.icon} 
          onClose={() => setActiveApp(null)}
        >
          <currentOpenApp.component />
        </Window>
      )}

      {/* Barra de Tareas */}
      <Taskbar 
        activeApps={allowedApps.map(app => ({ ...app, isOpen: activeApp === app.id }))} 
        onToggleApp={toggleApp} 
      />
    </div>
  );
}