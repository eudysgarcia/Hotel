// src/pages/CheckOut.jsx
import React, { useState } from 'react';
import { db } from '../firebase/config';
import { collection, getDocs, doc, query, where, writeBatch } from 'firebase/firestore';
import { Search, UserX, Receipt, BadgeInfo, CreditCard } from 'lucide-react';

export default function CheckOut() {
  const [roomNum, setRoomNum] = useState('');
  const [stayData, setStayData] = useState(null);
  const [consumptions, setConsumptions] = useState([]);
  const [totalCharges, setTotalCharges] = useState(0);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const searchOccupiedRoom = async () => {
    if (!roomNum.trim()) return;
    setLoading(true);
    setMessage('');
    setStayData(null);
    setConsumptions([]);

    try {
      const roomSnap = await getDocs(query(collection(db, 'rooms'), where('id', '==', roomNum.trim())));
      if (roomSnap.empty) {
        setMessage('El número de habitación no es válido.');
        return;
      }

      const roomDoc = roomSnap.docs[0].data();
      if (roomDoc.status !== 'ocupada' || !roomDoc.currentReservationId) {
        setMessage('La habitación no se encuentra ocupada actualmente.');
        return;
      }

      // Cargar Consumos asociados
      const consQuery = query(
        collection(db, 'consumptions'), 
        where('roomNumber', '==', roomNum.trim()), 
        where('status', '==', 'pendiente')
      );
      const consSnap = await getDocs(consQuery);
      
      const consList = consSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      const extraTotal = consList.reduce((acc, curr) => acc + curr.amount, 0);

      setStayData({
        roomId: roomNum.trim(),
        reservationId: roomDoc.currentReservationId
      });
      setConsumptions(consList);
      setTotalCharges(extraTotal);
    } catch (err) {
      setMessage('Error al cargar la cuenta de la habitación.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckoutProcess = async () => {
    const batch = writeBatch(db);

    // 1. Liberar la habitación física y marcarla para limpieza
    const roomRef = doc(db, 'rooms', stayData.roomId);
    batch.update(roomRef, {
      status: 'sucia',
      currentReservationId: null,
      currentGuestId: null
    });

    // 2. Marcar la reservación como completada
    const resRef = doc(db, 'reservations', stayData.reservationId);
    batch.update(resRef, {
      status: 'completada'
    });

    // 3. Marcar consumos como pagados
    consumptions.forEach(c => {
      const cRef = doc(db, 'consumptions', c.id);
      batch.update(cRef, { status: 'pagado' });
    });

    await batch.commit();
    setMessage('Salida (Check-Out) confirmada con éxito. Habitación liberada y enviada a limpieza.');
    setStayData(null);
    setRoomNum('');
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-neutral-900/40 border border-white/5 p-6 rounded-2xl shadow-lg">
        <h3 className="text-lg font-bold text-sky-400 mb-4 flex items-center gap-2">
          <UserX size={20} />
          Registro de Salida (Check-Out)
        </h3>

        {/* Buscador de Habitación Ocupada */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-neutral-300">Habitación Ocupada a Facturar</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                <Search size={14} />
              </span>
              <input 
                type="text" 
                placeholder="Número de habitación (ej: 102)" 
                className="w-full pl-9 pr-3 py-2 bg-neutral-950/40 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all duration-200" 
                value={roomNum} 
                onChange={e => setRoomNum(e.target.value)} 
              />
            </div>
            <button 
              className="px-5 bg-sky-600 hover:bg-sky-500 rounded-lg text-white font-semibold text-xs transition-colors cursor-pointer" 
              onClick={searchOccupiedRoom}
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

        {/* Liquidación de Cuenta y Boleta de Facturación */}
        {stayData && (
          <div className="mt-6 space-y-5 animate-scale-up">
            <div className="bg-black/40 border border-white/5 rounded-xl p-5 space-y-4">
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <h4 className="text-sm font-bold text-sky-300 flex items-center gap-1.5">
                  <Receipt size={16} />
                  Factura Detallada - Habitación {stayData.roomId}
                </h4>
                <span className="text-[10px] text-neutral-400">Código Reserva: {stayData.reservationId}</span>
              </div>

              {/* Lista de Consumos Adicionales */}
              <div className="space-y-2">
                <span className="text-xs text-neutral-400 font-semibold">Cargos Adicionales / Servicios:</span>
                {consumptions.length === 0 ? (
                  <p className="text-xs text-neutral-500 italic pl-1">No se registran consumos ni extras adicionales durante la estancia.</p>
                ) : (
                  <div className="space-y-1.5 pl-1 max-h-36 overflow-y-auto">
                    {consumptions.map(c => (
                      <div key={c.id} className="flex justify-between items-center text-xs">
                        <span className="text-neutral-300">{c.description}</span>
                        <span className="text-neutral-100 font-bold">${c.amount.toFixed(2)} USD</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Línea Divisoria */}
              <div className="border-t border-white/5 pt-3">
                <div className="flex justify-between text-xs text-neutral-400">
                  <span>Hospedaje Base (Cubierto en Garantía):</span>
                  <span className="text-emerald-400 font-semibold">CUBIERTO (100%)</span>
                </div>
                <div className="flex justify-between items-center text-sm font-bold text-white mt-2">
                  <span>Monto Extra por Pagar:</span>
                  <span className="text-red-400 text-lg">${totalCharges.toFixed(2)} USD</span>
                </div>
              </div>
            </div>

            {/* Metodo de Pago Adicional */}
            <div className="bg-neutral-900/50 border border-white/5 rounded-xl p-4 flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-sky-500/10 text-sky-400">
                <CreditCard size={18} />
              </div>
              <div className="text-left">
                <h5 className="text-xs font-bold text-neutral-200">Cierre de Cuenta</h5>
                <p className="text-[10px] text-neutral-400 mt-0.5">Se registra el ingreso en caja en efectivo o tarjeta por consumos adicionales.</p>
              </div>
            </div>

            <button 
              className="w-full py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 rounded-lg text-white font-bold text-xs shadow-lg hover:shadow-red-500/10 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all" 
              onClick={handleCheckoutProcess}
            >
              Liquidar Extras y Confirmar Salida
            </button>
          </div>
        )}
      </div>
    </div>
  );
}