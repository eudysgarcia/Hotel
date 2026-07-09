// src/pages/Reservations.jsx
import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, addDoc, getDocs, query, orderBy } from 'firebase/firestore';
import { User, Calendar, CreditCard, Building, FileText, Search } from 'lucide-react';

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    guestName: '',
    guestId: '',
    startDate: '',
    endDate: '',
    roomType: 'sencilla',
    pricePerNight: 100
  });

  const loadReservations = async () => {
    const q = query(collection(db, 'reservations'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    setReservations(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    loadReservations();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const days = (new Date(formData.endDate) - new Date(formData.startDate)) / (1000 * 60 * 60 * 24);
    const totalCost = days * formData.pricePerNight;
    const reservationNumber = 'RES-' + Math.floor(100000 + Math.random() * 900000);

    await addDoc(collection(db, 'reservations'), {
      reservationNumber,
      guest: {
        name: formData.guestName,
        documentId: formData.guestId
      },
      startDate: formData.startDate,
      endDate: formData.endDate,
      roomType: formData.roomType,
      status: 'pendiente',
      totalStayCost: totalCost,
      depositPaid: false,
      createdAt: new Date()
    });

    setFormData({ guestName: '', guestId: '', startDate: '', endDate: '', roomType: 'sencilla', pricePerNight: 100 });
    loadReservations();
  };

  // Filtrar reservaciones por buscador
  const filteredReservations = reservations.filter(res => 
    res.guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    res.reservationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    res.guest.documentId.includes(searchTerm)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.8fr] gap-6 max-w-7xl mx-auto">
      {/* Columna Izquierda: Formulario */}
      <div className="bg-neutral-900/40 border border-white/5 p-6 rounded-2xl flex flex-col justify-between shadow-lg">
        <div>
          <h3 className="text-lg font-bold text-sky-400 mb-5 flex items-center gap-2">
            <FileText size={18} />
            Crear Nueva Reservación
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-neutral-300">Nombre del Huésped</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                  <User size={14} />
                </span>
                <input 
                  type="text" 
                  className="w-full pl-9 pr-3 py-2 bg-neutral-950/40 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all duration-200" 
                  placeholder="Nombre completo"
                  value={formData.guestName} 
                  onChange={e => setFormData({...formData, guestName: e.target.value})} 
                  required 
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-neutral-300">Cédula o ID de Identidad</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                  <CreditCard size={14} />
                </span>
                <input 
                  type="text" 
                  className="w-full pl-9 pr-3 py-2 bg-neutral-950/40 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all duration-200" 
                  placeholder="Cédula, pasaporte, etc."
                  value={formData.guestId} 
                  onChange={e => setFormData({...formData, guestId: e.target.value})} 
                  required 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-neutral-300">Check-In</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                    <Calendar size={14} />
                  </span>
                  <input 
                    type="date" 
                    className="w-full pl-9 pr-3 py-2 bg-neutral-950/40 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all" 
                    value={formData.startDate} 
                    onChange={e => setFormData({...formData, startDate: e.target.value})} 
                    required 
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-neutral-300">Check-Out</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                    <Calendar size={14} />
                  </span>
                  <input 
                    type="date" 
                    className="w-full pl-9 pr-3 py-2 bg-neutral-950/40 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all" 
                    value={formData.endDate} 
                    onChange={e => setFormData({...formData, endDate: e.target.value})} 
                    required 
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-neutral-300">Categoría de Habitación</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                  <Building size={14} />
                </span>
                <select 
                  className="w-full pl-9 pr-3 py-2 bg-neutral-950/50 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all" 
                  value={formData.roomType} 
                  onChange={e => setFormData({...formData, roomType: e.target.value, pricePerNight: e.target.value === 'suite' ? 250 : e.target.value === 'doble' ? 160 : 100})}
                >
                  <option value="sencilla" className="bg-neutral-900">Sencilla ($100/Noche)</option>
                  <option value="doble" className="bg-neutral-900">Doble ($160/Noche)</option>
                  <option value="suite" className="bg-neutral-900">Suite ($250/Noche)</option>
                </select>
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full py-2.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 rounded-lg text-white font-semibold text-xs shadow-lg hover:shadow-sky-500/10 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
            >
              Crear Reserva e Imprimir Comprobante
            </button>
          </form>
        </div>
      </div>

      {/* Columna Derecha: Listado */}
      <div className="bg-neutral-900/40 border border-white/5 p-6 rounded-2xl flex flex-col shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <h3 className="text-lg font-bold text-sky-400">Historial y Consultas</h3>
          
          {/* Buscador */}
          <div className="relative w-full sm:w-64">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
              <Search size={14} />
            </span>
            <input 
              type="text" 
              placeholder="Buscar por cliente o código..." 
              className="w-full pl-9 pr-3 py-1.5 bg-neutral-950/40 border border-white/10 rounded-lg text-white text-xs focus:outline-none focus:border-sky-500 transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto border border-white/5 rounded-xl shadow-inner">
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-900/70 uppercase text-sky-400 font-semibold tracking-wider border-b border-white/10">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Huésped</th>
                <th className="px-4 py-3">Período</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredReservations.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-neutral-500 italic">No se encontraron reservaciones registradas.</td>
                </tr>
              ) : (
                filteredReservations.map(res => (
                  <tr key={res.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3.5 font-bold text-white tracking-wide">{res.reservationNumber}</td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-neutral-200">{res.guest.name}</div>
                      <div className="text-[10px] text-neutral-400 mt-0.5">{res.guest.documentId}</div>
                    </td>
                    <td className="px-4 py-3.5 text-neutral-300">
                      <div>{res.startDate}</div>
                      <div className="text-[10px] text-neutral-500 mt-0.5">al {res.endDate}</div>
                    </td>
                    <td className="px-4 py-3.5 uppercase font-medium text-neutral-400">{res.roomType}</td>
                    <td className="px-4 py-3.5 text-center">
                      <span className={`px-2 py-1 rounded-md text-[9px] font-bold tracking-wider ${
                        res.status === 'pendiente' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                        res.status === 'activa' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' :
                        'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {res.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}