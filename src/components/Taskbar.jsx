// src/components/Taskbar.jsx
import React, { useState, useEffect } from 'react';
import { LogOut, ShieldCheck, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Taskbar({ activeApps = [], onToggleApp }) {
  const { logout, currentUser } = useAuth();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 h-14 bg-neutral-900/75 backdrop-blur-2xl border border-white/10 rounded-2xl flex items-center justify-between px-5 z-[9999] shadow-2xl w-[95vw] max-w-[1000px] select-none">
      
      {/* Lado Izquierdo: Logotipo y Rol */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-400/20 flex items-center justify-center text-sky-400 font-bold text-sm shadow-[0_0_10px_rgba(14,165,233,0.15)]">
          H
        </div>
        <div className="hidden sm:flex flex-col text-left">
          <span className="text-[11px] font-bold text-neutral-200 leading-tight">Hotel App MVP</span>
          <span className="text-[9px] text-sky-400 font-medium tracking-wide flex items-center gap-1">
            <ShieldCheck size={9} />
            {currentUser?.role?.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Centro: Accesos Directos de Aplicaciones */}
      <div className="flex items-center gap-1.5 bg-black/20 px-2 py-1 rounded-xl border border-white/5">
        {activeApps.map((app) => (
          <button 
            key={app.id} 
            className={`relative w-10 h-10 rounded-lg text-white cursor-pointer flex items-center justify-center hover:bg-white/10 hover:scale-105 active:scale-95 transition-all duration-200 ${
              app.isOpen ? 'bg-white/5 shadow-inner' : ''
            }`}
            onClick={() => onToggleApp(app.id)}
            title={app.title}
          >
            <app.icon size={20} className={app.isOpen ? 'text-sky-400' : 'text-neutral-300'} />
            
            {/* Indicador de aplicación abierta (estilo Windows 11 / macOS) */}
            {app.isOpen && (
              <span className="absolute bottom-1 w-1.5 h-1.5 bg-sky-400 rounded-full shadow-[0_0_5px_rgba(14,165,233,0.8)]"></span>
            )}
          </button>
        ))}
      </div>

      {/* Lado Derecho: Reloj y Botón de Salida */}
      <div className="flex items-center gap-4">
        {/* Reloj y Fecha */}
        <div className="flex items-center gap-2 text-right">
          <Clock size={14} className="text-neutral-400 hidden xs:block" />
          <div className="flex flex-col text-xs leading-none">
            <span className="font-semibold text-neutral-200">
              {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="text-[9px] text-neutral-400 font-medium mt-0.5">
              {time.toLocaleDateString([], { day: '2-digit', month: '2-digit' })}
            </span>
          </div>
        </div>

        {/* Separador */}
        <div className="h-6 w-px bg-white/10"></div>

        {/* Botón de Logout */}
        <button 
          className="w-8 h-8 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-neutral-400 hover:text-red-400 border border-transparent hover:border-red-500/30 cursor-pointer flex items-center justify-center transition-all duration-200" 
          onClick={logout} 
          title="Cerrar Sesión"
        >
          <LogOut size={15} />
        </button>
      </div>
    </div>
  );
}