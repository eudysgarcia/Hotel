// src/components/Window.jsx
import React, { useState } from 'react';
import { X, Minimize2, Maximize2 } from 'lucide-react';

export default function Window({ title, children, onClose, icon: Icon, defaultSize = { w: 850, h: 600 } }) {
  const [isMaximized, setIsMaximized] = useState(false);
  const [position, setPosition] = useState({ x: 80, y: 30 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    if (isMaximized) return;
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragOffset.x,
      y: e.clientY - dragOffset.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const windowStyles = isMaximized 
    ? { top: 0, left: 0, width: '100vw', height: 'calc(100vh - 80px)', position: 'fixed' }
    : { top: `${position.y}px`, left: `${position.x}px`, width: `${defaultSize.w}px`, height: `${defaultSize.h}px` };

  return (
    <div 
      className="absolute glass-panel rounded-xl overflow-hidden flex flex-col z-10 min-w-[320px] transition-all duration-150 animate-scale-up" 
      style={windowStyles}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Cabecera de la Ventana */}
      <div 
        className="h-11 bg-black/40 flex items-center justify-between px-4 cursor-move border-b border-white/5 select-none"
        onMouseDown={handleMouseDown}
      >
        <div className="text-xs font-semibold flex items-center gap-2.5 text-neutral-200">
          {Icon && <Icon size={16} className="text-sky-400" />}
          <span>{title}</span>
        </div>
        <div className="flex gap-1.5">
          <button 
            className="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer" 
            onClick={() => setIsMaximized(!isMaximized)}
          >
            {isMaximized ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
          <button 
            className="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-400 hover:text-white hover:bg-red-500/90 transition-all cursor-pointer" 
            onClick={onClose}
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Contenido Interno de la Ventana */}
      <div className="flex-1 p-6 overflow-y-auto bg-neutral-950/45 text-white">
        {children}
      </div>
    </div>
  );
}