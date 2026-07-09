// src/pages/Housekeeping.jsx
import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { collection, getDocs, doc, updateDoc, addDoc, query, orderBy } from 'firebase/firestore';
import { Brush, CheckCircle, Package, ArrowRight, Activity, Wrench, History, ClipboardList } from 'lucide-react';

export default function Housekeeping() {
  const { currentUser } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  
  // Estados para consumo de Minibar
  const [selectedDrink, setSelectedDrink] = useState('cerveza');
  const [qty, setQty] = useState(1);

  // Estados para Registro de Mantenimiento
  const [maintRoom, setMaintRoom] = useState('');
  const [taskType, setTaskType] = useState('reparacion');
  const [maintNotes, setMaintNotes] = useState('');
  const [resolveRoom, setResolveRoom] = useState(true); // Cambiar estado a disponible/mantenimiento

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('minibar'); // 'minibar', 'mantenimiento', 'historial'

  const loadData = async () => {
    // 1. Cargar Habitaciones
    const roomsSnap = await getDocs(collection(db, 'rooms'));
    setRooms(roomsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.id.localeCompare(b.id)));

    // 2. Cargar Historial de Mantenimientos
    const maintQ = query(collection(db, 'maintenance'), orderBy('date', 'desc'));
    const maintSnap = await getDocs(maintQ);
    setMaintenanceLogs(maintSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    loadData();
  }, []);

  const changeRoomStatus = async (roomId, newStatus) => {
    await updateDoc(doc(db, 'rooms', roomId), { status: newStatus });
    loadData();
  };

  // Enviar Cargo de Nevera Ejecutiva
  const handleMinibarCharge = async () => {
    if (!selectedRoom) return alert("Seleccione una habitación activa.");
    setLoading(true);

    const drinkPrices = { agua: 2.0, refresco: 2.5, cerveza: 4.0, papas_fritas: 3.0 };
    const price = drinkPrices[selectedDrink] || 0;
    const finalAmount = price * parseInt(qty);

    const currentStock = selectedRoom.minibarInventory?.[selectedDrink] || 0;
    if (currentStock < qty) {
      alert(`Inventario insuficiente en minibar de la Hab. ${selectedRoom.id}. Cantidad disponible: ${currentStock}`);
      setLoading(false);
      return;
    }

    try {
      const updatedMinibar = { ...selectedRoom.minibarInventory };
      updatedMinibar[selectedDrink] = currentStock - qty;

      await updateDoc(doc(db, 'rooms', selectedRoom.id), {
        minibarInventory: updatedMinibar
      });

      await addDoc(collection(db, 'consumptions'), {
        roomNumber: selectedRoom.id,
        reservationId: selectedRoom.currentReservationId,
        serviceType: 'nevera_ejecutiva',
        description: `Minibar: ${qty}x ${selectedDrink}`,
        amount: finalAmount,
        date: new Date(),
        status: 'pendiente'
      });

      alert("Consumo de minibar registrado y stock descontado.");
      setSelectedRoom(null);
      loadData();
    } catch (err) {
      alert("Error al cargar consumo de minibar.");
    } finally {
      setLoading(false);
    }
  };

  // Enviar Reporte de Mantenimiento / Reparación
  const handleMaintenanceSubmit = async (e) => {
    e.preventDefault();
    if (!maintRoom) return alert("Seleccione el número de habitación.");
    setLoading(true);

    try {
      // 1. Guardar registro en la colección 'maintenance'
      await addDoc(collection(db, 'maintenance'), {
        roomNumber: maintRoom,
        taskType: taskType,
        operatorId: currentUser.uid,
        operatorName: currentUser.name,
        notes: maintNotes,
        date: new Date()
      });

      // 2. Actualizar estado de la habitación física
      let newStatus = 'disponible';
      if (taskType === 'reparacion' || taskType === 'mantenimiento_preventivo') {
        newStatus = resolveRoom ? 'mantenimiento' : 'disponible';
      } else if (taskType === 'limpieza') {
        newStatus = 'disponible';
      }

      await updateDoc(doc(db, 'rooms', maintRoom), {
        status: newStatus
      });

      alert(`Reporte registrado. Habitación ${maintRoom} puesta en estado '${newStatus}'.`);
      setMaintRoom('');
      setMaintNotes('');
      loadData();
    } catch (err) {
      alert("Error al guardar el reporte de mantenimiento.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-6 max-w-7xl mx-auto">
      {/* Panel Izquierdo: Cuadrícula de Habitaciones */}
      <div className="bg-neutral-900/40 border border-white/5 p-6 rounded-2xl shadow-lg">
        <h3 className="text-lg font-bold text-sky-400 mb-5 flex items-center gap-2">
          <Brush size={20} className="text-teal-400" />
          Estado de Habitaciones y Limpieza
        </h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {rooms.map(room => {
            const isOcupada = room.status === 'ocupada';
            const isSucia = room.status === 'sucia';
            const isDisponible = room.status === 'disponible';
            const isMantenimiento = room.status === 'mantenimiento';
            
            return (
              <div 
                key={room.id} 
                className={`p-4 rounded-xl border text-center transition-all duration-300 relative group flex flex-col justify-between h-[120px] ${
                  isOcupada ? 'bg-sky-500/5 hover:bg-sky-500/10 border-sky-500/20 text-sky-200 cursor-pointer shadow-[0_4px_20px_rgba(14,165,233,0.05)]' :
                  isSucia ? 'bg-rose-500/5 hover:bg-rose-500/10 border-rose-500/20 text-rose-200 shadow-[0_4px_20px_rgba(239,68,68,0.05)]' :
                  isDisponible ? 'bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/20 text-emerald-200 shadow-[0_4px_20px_rgba(16,185,129,0.05)]' :
                  'bg-amber-500/5 hover:bg-amber-500/10 border-amber-500/20 text-amber-200 shadow-[0_4px_20px_rgba(245,158,11,0.05)]'
                } ${selectedRoom?.id === room.id ? 'ring-2 ring-sky-500 border-transparent bg-sky-500/10' : ''}`}
                onClick={() => {
                  if (isOcupada) {
                    setSelectedRoom(room);
                    setActiveTab('minibar');
                  } else {
                    setMaintRoom(room.id);
                    setActiveTab('mantenimiento');
                  }
                }}
              >
                <div className="flex justify-between items-start">
                  <span className="text-2xl font-bold tracking-tight text-white">{room.id}</span>
                  <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                    isDisponible ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/20' :
                    isOcupada ? 'bg-sky-500/20 text-sky-300 border border-sky-500/20' :
                    isSucia ? 'bg-rose-500/20 text-rose-300 border border-rose-500/20' :
                    'bg-amber-500/20 text-amber-300 border border-amber-500/20'
                  }`}>
                    {room.type}
                  </span>
                </div>

                <div className="flex flex-col items-left text-left mt-2">
                  <span className="text-[10px] text-neutral-400 font-medium capitalize">
                    Estado: <strong className="text-neutral-200">{room.status}</strong>
                  </span>
                  
                  {/* Botón de limpiar para habitaciones sucias o reparar */}
                  {isSucia ? (
                    <button 
                      className="w-full mt-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-[10px] text-white rounded-md font-semibold cursor-pointer shadow-md shadow-emerald-950/20 transition-all flex items-center justify-center gap-1"
                      onClick={(e) => { e.stopPropagation(); changeRoomStatus(room.id, 'disponible'); }}
                    >
                      <CheckCircle size={10} />
                      Marcar Limpia
                    </button>
                  ) : isMantenimiento ? (
                    <button 
                      className="w-full mt-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-[10px] text-white rounded-md font-semibold cursor-pointer shadow-md shadow-emerald-950/20 transition-all flex items-center justify-center gap-1"
                      onClick={(e) => { e.stopPropagation(); changeRoomStatus(room.id, 'disponible'); }}
                    >
                      <CheckCircle size={10} />
                      Habilitar Hab.
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Panel Derecho: Tabs de Minibar / Mantenimiento / Historial */}
      <div className="bg-neutral-900/40 border border-white/5 p-6 rounded-2xl shadow-lg flex flex-col">
        {/* Barra de Pestañas */}
        <div className="flex border-b border-white/10 pb-3 mb-4 gap-2">
          <button 
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'minibar' ? 'bg-sky-600 text-white' : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
            onClick={() => setActiveTab('minibar')}
          >
            <Package size={14} />
            Nevera (Minibar)
          </button>
          <button 
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'mantenimiento' ? 'bg-teal-600 text-white' : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
            onClick={() => setActiveTab('mantenimiento')}
          >
            <Wrench size={14} />
            Reportar Falla
          </button>
          <button 
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'historial' ? 'bg-indigo-600 text-white' : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
            onClick={() => setActiveTab('historial')}
          >
            <History size={14} />
            Historial
          </button>
        </div>

        {/* CONTENIDO TAB 1: MINIBAR */}
        {activeTab === 'minibar' && (
          <div className="space-y-4">
            {selectedRoom ? (
              <div className="space-y-4 animate-scale-up">
                <div className="bg-black/35 border border-white/5 p-4 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-neutral-400 font-semibold">Habitación:</span>
                    <span className="text-lg font-bold text-white">Hab. {selectedRoom.id}</span>
                  </div>
                  
                  <div className="space-y-2 border-t border-white/5 pt-3">
                    <span className="text-[10px] uppercase font-bold text-sky-300 tracking-wider flex items-center gap-1.5">
                      <Activity size={12} />
                      Stock Disponible en Minibar
                    </span>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="bg-neutral-950/45 p-2 rounded-lg text-center border border-white/5">
                        <div className="text-[9px] text-neutral-400 uppercase">Cerveza</div>
                        <div className="text-base font-bold text-white mt-0.5">{selectedRoom.minibarInventory?.cerveza ?? 0}</div>
                      </div>
                      <div className="bg-neutral-950/45 p-2 rounded-lg text-center border border-white/5">
                        <div className="text-[9px] text-neutral-400 uppercase">Agua</div>
                        <div className="text-base font-bold text-white mt-0.5">{selectedRoom.minibarInventory?.agua ?? 0}</div>
                      </div>
                      <div className="bg-neutral-950/45 p-2 rounded-lg text-center border border-white/5">
                        <div className="text-[9px] text-neutral-400 uppercase">Refresco</div>
                        <div className="text-base font-bold text-white mt-0.5">{selectedRoom.minibarInventory?.refresco ?? 0}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-neutral-300">Artículo Consumido</label>
                    <select 
                      className="w-full px-3 py-2 bg-neutral-950/60 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all" 
                      value={selectedDrink} 
                      onChange={e => setSelectedDrink(e.target.value)}
                    >
                      <option value="cerveza">Cerveza ($4.00 USD)</option>
                      <option value="agua">Agua ($2.00 USD)</option>
                      <option value="refresco">Refresco ($2.50 USD)</option>
                      <option value="papas_fritas">Papas Fritas ($3.00 USD)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-neutral-300">Cantidad Consumida</label>
                    <input 
                      type="number" 
                      className="w-full px-3 py-2 bg-neutral-950/60 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all" 
                      min="1" 
                      value={qty} 
                      onChange={e => setQty(e.target.value)} 
                    />
                  </div>

                  <button 
                    className="w-full py-2.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 border border-white/10 rounded-lg text-white font-semibold text-xs shadow-lg hover:shadow-sky-500/10 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-1" 
                    onClick={handleMinibarCharge}
                    disabled={loading}
                  >
                    {loading ? 'Procesando...' : 'Confirmar y Cargar a Cuenta'}
                    <ArrowRight size={14} />
                  </button>
                  <button 
                    className="w-full py-2 bg-neutral-800 hover:bg-neutral-700 border border-white/5 rounded-lg text-neutral-300 text-xs transition-colors cursor-pointer" 
                    onClick={() => setSelectedRoom(null)}
                  >
                    Cancelar Selección
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-44 border border-dashed border-white/10 rounded-xl flex items-center justify-center p-4 text-center">
                <p className="text-xs text-neutral-500 max-w-[200px] leading-relaxed">
                  Haz clic sobre una habitación marcada como **ocupada** (azul) para descontar su inventario de nevera.
                </p>
              </div>
            )}
          </div>
        )}

        {/* CONTENIDO TAB 2: REGISTRO DE MANTENIMIENTO */}
        {activeTab === 'mantenimiento' && (
          <div className="animate-scale-up space-y-4 text-left">
            <h4 className="text-xs font-bold text-teal-400 flex items-center gap-1 uppercase tracking-wider">
              <Wrench size={12} />
              Ingresar Orden de Reparación / Limpieza
            </h4>
            <form onSubmit={handleMaintenanceSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-neutral-300">Número de Habitación</label>
                <select 
                  className="w-full px-3 py-2 bg-neutral-950/60 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all"
                  value={maintRoom}
                  onChange={e => setMaintRoom(e.target.value)}
                  required
                >
                  <option value="">Seleccione una habitación...</option>
                  {rooms.map(room => (
                    <option key={room.id} value={room.id}>Habitación {room.id} ({room.status})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-neutral-300">Tipo de Tarea / Incidencia</label>
                <select 
                  className="w-full px-3 py-2 bg-neutral-950/60 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all"
                  value={taskType}
                  onChange={e => setTaskType(e.target.value)}
                  required
                >
                  <option value="reparacion">Reparación (Ej: Fuga, Foco, Aire Acondicionado)</option>
                  <option value="limpieza">Limpieza General / Sanitización</option>
                  <option value="mantenimiento_preventivo">Mantenimiento Preventivo</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-neutral-300">Observaciones / Detalles</label>
                <textarea 
                  rows="3"
                  className="w-full px-3 py-2 bg-neutral-950/60 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all"
                  placeholder="Detalla la incidencia..."
                  value={maintNotes}
                  onChange={e => setMaintNotes(e.target.value)}
                  required
                ></textarea>
              </div>

              {/* Si es reparación o preventivo, se puede bloquear la habitación poniéndola en 'mantenimiento' */}
              {(taskType === 'reparacion' || taskType === 'mantenimiento_preventivo') && (
                <div className="flex items-center gap-2 bg-black/20 p-3 rounded-lg border border-white/5">
                  <input 
                    type="checkbox" 
                    id="resolveRoom" 
                    className="accent-teal-500 cursor-pointer"
                    checked={resolveRoom} 
                    onChange={e => setResolveRoom(e.target.checked)} 
                  />
                  <label htmlFor="resolveRoom" className="text-xs text-neutral-300 cursor-pointer select-none">
                    Poner habitación en estado de **mantenimiento** (bloquear alquiler)
                  </label>
                </div>
              )}

              <button 
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 border border-white/10 rounded-lg text-white font-semibold text-xs shadow-lg hover:shadow-teal-500/10 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-1.5"
                disabled={loading}
              >
                {loading ? 'Registrando...' : 'Registrar Orden / Cambiar Estado'}
              </button>
            </form>
          </div>
        )}

        {/* CONTENIDO TAB 3: HISTORIAL */}
        {activeTab === 'historial' && (
          <div className="animate-scale-up space-y-3 flex-1 flex flex-col min-h-0 text-left">
            <h4 className="text-xs font-bold text-indigo-400 flex items-center gap-1 uppercase tracking-wider">
              <ClipboardList size={12} />
              Registro Reciente de Mantenimientos
            </h4>
            <div className="overflow-y-auto flex-1 space-y-2 max-h-[300px] border border-white/5 rounded-xl p-2 bg-black/20">
              {maintenanceLogs.length === 0 ? (
                <p className="text-xs text-neutral-500 italic text-center py-6">No hay registros de mantenimientos recientes.</p>
              ) : (
                maintenanceLogs.map(log => (
                  <div key={log.id} className="bg-neutral-900/60 border border-white/5 p-3 rounded-lg text-xs space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white">Habitación {log.roomNumber}</span>
                      <span className="text-[10px] text-neutral-400">
                        {log.date?.seconds ? new Date(log.date.seconds * 1000).toLocaleDateString([], {day:'2-digit', month:'2-digit'}) : 'Hoy'}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px]">
                      <span className="text-neutral-400 font-medium">Operador: <strong className="text-neutral-300">{log.operatorName || 'Personal'}</strong></span>
                      <span className="text-sky-300 font-semibold uppercase text-[9px]">{log.taskType}</span>
                    </div>
                    <p className="text-neutral-300 text-[11px] leading-relaxed border-t border-white/5 pt-1.5 italic">
                      "{log.notes}"
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}