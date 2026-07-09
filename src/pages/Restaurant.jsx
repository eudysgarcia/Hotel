// src/pages/Restaurant.jsx
import React, { useState } from 'react';
import { db } from '../firebase/config';
import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';
import { UtensilsCrossed, Building2, FileEdit, DollarSign, BadgeAlert, Sparkles } from 'lucide-react';

export default function Restaurant() {
  const [roomNum, setRoomNum] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [totalCost, setTotalCost] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCharge = async (e) => {
    e.preventDefault();
    setSuccess('');
    setLoading(true);

    try {
      const snap = await getDocs(query(collection(db, 'rooms'), where('id', '==', roomNum.trim())));
      if (snap.empty) {
        alert('La habitación no existe en el sistema.');
        setLoading(false);
        return;
      }

      const roomData = snap.docs[0].data();
      if (roomData.status !== 'ocupada') {
        alert('La habitación no está actualmente ocupada por ningún huésped.');
        setLoading(false);
        return;
      }

      // Guardar el cargo
      await addDoc(collection(db, 'consumptions'), {
        roomNumber: roomNum.trim(),
        reservationId: roomData.currentReservationId,
        serviceType: 'restaurante',
        description: `Consumo Restaurante: ${itemDescription}`,
        amount: parseFloat(totalCost),
        date: new Date(),
        status: 'pendiente'
      });

      setSuccess(`Monto de $${parseFloat(totalCost).toFixed(2)} USD cargado a la Habitación ${roomNum} con éxito.`);
      setRoomNum('');
      setItemDescription('');
      setTotalCost('');
    } catch (err) {
      alert('Ocurrió un error al registrar el cargo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-neutral-900/40 border border-white/5 p-6 rounded-2xl shadow-lg relative overflow-hidden">
        {/* Adorno decorativo de luz de fondo */}
        <div className="absolute -top-10 -right-10 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <h3 className="text-lg font-bold text-sky-400 mb-5 flex items-center gap-2">
          <UtensilsCrossed size={20} className="text-amber-400 animate-pulse" />
          Registrar Cargo de Restaurante
        </h3>
        
        <form onSubmit={handleCharge} className="space-y-4">
          {/* Habitación */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-neutral-300">Habitación Destino</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                <Building2 size={14} />
              </span>
              <input 
                type="text" 
                className="w-full pl-9 pr-3 py-2 bg-neutral-950/40 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all duration-200" 
                value={roomNum} 
                onChange={e => setRoomNum(e.target.value)} 
                required 
                placeholder="Ej: 102" 
              />
            </div>
          </div>

          {/* Platillos / Concepto */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-neutral-300">Concepto de Alimentos / Bebidas</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                <FileEdit size={14} />
              </span>
              <input 
                type="text" 
                className="w-full pl-9 pr-3 py-2 bg-neutral-950/40 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all duration-200" 
                value={itemDescription} 
                onChange={e => setItemDescription(e.target.value)} 
                required 
                placeholder="Ej: Plato fuerte de mariscos + refresco" 
              />
            </div>
          </div>

          {/* Monto del ticket */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-neutral-300">Monto Total Facturado</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                <DollarSign size={14} />
              </span>
              <input 
                type="number" 
                step="0.01" 
                className="w-full pl-9 pr-3 py-2 bg-neutral-950/40 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all duration-200" 
                value={totalCost} 
                onChange={e => setTotalCost(e.target.value)} 
                required 
                placeholder="0.00" 
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 border border-white/10 rounded-lg text-white font-semibold text-xs shadow-lg hover:shadow-amber-500/10 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all"
            disabled={loading}
          >
            {loading ? 'Procesando cargo...' : 'Cargar a la Habitación'}
          </button>
        </form>

        {success && (
          <div className="mt-5 p-3.5 bg-emerald-950/30 border border-emerald-500/20 text-emerald-300 text-xs rounded-xl flex items-center gap-2 animate-scale-up">
            <Sparkles size={14} className="shrink-0 text-emerald-400" />
            <span>{success}</span>
          </div>
        )}
      </div>
    </div>
  );
}