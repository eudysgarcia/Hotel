// src/pages/CheckIn.jsx
import React, { useState } from 'react';
import { db } from '../firebase/config';
import { collection, getDocs, doc, updateDoc, query, where } from 'firebase/firestore';
import { Search, UserCheck, Key, HelpCircle, BadgeInfo, Receipt } from 'lucide-react';

export default function CheckIn() {
  const [resNumber, setResNumber] = useState('');
  const [reservation, setReservation] = useState(null);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const searchReservation = async () => {
    if (!resNumber.trim()) return;
    setLoading(true);
    setMessage('');
    try {
      const q = query(
        collection(db, 'reservations'), 
        where('reservationNumber', '==', resNumber.trim()), 
        where('status', '==', 'pendiente')
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        setReservation({ id: snap.docs[0].id, ...snap.docs[0].data() });
        loadAvailableRooms(snap.docs[0].data().roomType);
      } else {
        setReservation(null);
        setMessage('Reserva no encontrada o ya se encuentra activa.');
      }
    } catch (err) {
      setMessage('Error al buscar la reservación.');
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableRooms = async (type) => {
    const q = query(
      collection(db, 'rooms'), 
      where('status', '==', 'disponible'), 
      where('type', '==', type)
    );
    const snap = await getDocs(q);
    setAvailableRooms(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const handleCheckIn = async () => {
    if (!selectedRoom) return alert("Por favor, seleccione una habitación física.");

    const resRef = doc(db, 'reservations', reservation.id);
    await updateDoc(resRef, {
      status: 'activa',
      roomNumber: selectedRoom,
      depositPaid: true
    });

    const roomRef = doc(db, 'rooms', selectedRoom);
    await updateDoc(roomRef, {
      status: 'ocupada',
      currentReservationId: reservation.id,
      currentGuestId: reservation.guest.documentId
    });

    setMessage(`¡Check-in Completado! Habitación ${selectedRoom} asignada con éxito.`);
    setReservation(null);
    setResNumber('');
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-neutral-900/40 border border-white/5 p-6 rounded-2xl shadow-lg">
        <h3 className="text-lg font-bold text-sky-400 mb-4 flex items-center gap-2">
          <UserCheck size={20} />
          Registro de Entrada (Check-In)
        </h3>
        
        {/* Buscador de Reserva */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-neutral-300">Buscar Reserva del Cliente</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                <Search size={14} />
              </span>
              <input 
                type="text" 
                placeholder="Código de Reserva (ej: RES-123456)" 
                className="w-full pl-9 pr-3 py-2 bg-neutral-950/40 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all duration-200" 
                value={resNumber} 
                onChange={e => setResNumber(e.target.value)} 
              />
            </div>
            <button 
              className="px-5 bg-sky-600 hover:bg-sky-500 rounded-lg text-white font-semibold text-xs transition-colors cursor-pointer" 
              onClick={searchReservation}
              disabled={loading}
            >
              {loading ? 'Buscando...' : 'Buscar'}
            </button>
          </div>
        </div>

        {message && (
          <div className="mt-4 p-3 bg-sky-950/30 border border-sky-500/20 text-sky-300 text-xs rounded-lg flex items-center gap-2">
            <BadgeInfo size={14} className="shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {/* Detalles de la reserva encontrada */}
        {reservation && (
          <div className="mt-6 space-y-5 animate-scale-up">
            <div className="bg-black/30 border border-white/5 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider border-b border-white/5 pb-1">
                Detalles del Hospedaje
              </h4>
              <div className="grid grid-cols-2 gap-y-2 text-xs">
                <span className="text-neutral-400">Huésped:</span>
                <span className="text-neutral-200 font-semibold text-right">{reservation.guest.name}</span>
                
                <span className="text-neutral-400">Identificación:</span>
                <span className="text-neutral-200 font-semibold text-right">{reservation.guest.documentId}</span>
                
                <span className="text-neutral-400">Habitación tipo:</span>
                <span className="text-sky-300 font-semibold uppercase text-right">{reservation.roomType}</span>

                <span className="text-neutral-400">Fechas de estadía:</span>
                <span className="text-neutral-300 text-right">{reservation.startDate} al {reservation.endDate}</span>
              </div>
            </div>

            {/* Garantía y Facturación */}
            <div className="bg-orange-500/5 border border-orange-500/20 rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-orange-400 flex items-center gap-1">
                <Receipt size={14} />
                Depósito en Garantía Obligatorio (100%)
              </h4>
              <p className="text-[11px] text-neutral-400 leading-normal">
                Para formalizar el Check-In, se requiere registrar el cobro total en garantía en efectivo o tarjeta por un monto de:
              </p>
              <div className="text-xl font-bold text-orange-400">
                ${reservation.totalStayCost.toFixed(2)} USD
              </div>
            </div>

            {/* Asignación de Habitación Física */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-300 flex items-center gap-1">
                <Key size={13} className="text-sky-400" />
                Asignar Habitación Física Libre
              </label>
              <select 
                className="w-full px-3 py-2 bg-neutral-950/60 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all" 
                value={selectedRoom} 
                onChange={e => setSelectedRoom(e.target.value)}
              >
                <option value="" className="bg-neutral-900">Selecciona una habitación disponible...</option>
                {availableRooms.map(room => (
                  <option key={room.id} value={room.id} className="bg-neutral-900">
                    Habitación {room.id} (${room.pricePerNight}/Noche)
                  </option>
                ))}
              </select>
              {availableRooms.length === 0 && (
                <p className="text-[10px] text-red-400 mt-1 flex items-center gap-1">
                  <HelpCircle size={10} />
                  No quedan habitaciones de tipo '{reservation.roomType}' disponibles en inventario.
                </p>
              )}
            </div>

            <button 
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-lg text-white font-bold text-xs shadow-lg hover:shadow-emerald-500/10 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all" 
              onClick={handleCheckIn}
              disabled={availableRooms.length === 0}
            >
              Confirmar Depósito y Formalizar Check-In
            </button>
          </div>
        )}
      </div>
    </div>
  );
}