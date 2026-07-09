// src/pages/Reports.jsx
import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { BarChart3, TrendingUp, CalendarDays, ShieldAlert, Sparkles } from 'lucide-react';

export default function Reports() {
  const [reservations, setReservations] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchFinancials = async () => {
    try {
      const q = query(collection(db, 'reservations'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      const revenue = data
        .filter(r => r.status === 'completada')
        .reduce((acc, curr) => acc + curr.totalStayCost, 0);

      setReservations(data);
      setTotalRevenue(revenue);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinancials();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <h3 className="text-lg font-bold text-sky-400 border-b border-white/5 pb-3 flex items-center gap-2">
        <BarChart3 size={20} className="text-indigo-400" />
        Reportes Financieros y Auditoría
      </h3>

      {loading ? (
        <div className="text-center py-10 text-neutral-500 text-xs italic">Cargando estadísticas...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-6">
          
          {/* Card de Ingresos */}
          <div className="bg-emerald-950/15 border border-emerald-500/20 p-6 rounded-2xl flex flex-col justify-between shadow-[0_4px_30px_rgba(16,185,129,0.05)] relative overflow-hidden h-fit">
            {/* Destello decorativo */}
            <div className="absolute -top-12 -right-12 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>

            <div className="space-y-2">
              <span className="text-xs uppercase font-bold text-neutral-400 tracking-wider flex items-center gap-1.5 justify-center lg:justify-start">
                <TrendingUp size={14} className="text-emerald-400" />
                Ingresos Totales Facturados
              </span>
              <div className="text-3xl font-extrabold text-emerald-400 my-4 text-center lg:text-left tracking-tight">
                ${totalRevenue.toFixed(2)} USD
              </div>
            </div>

            <div className="border-t border-emerald-500/10 pt-3 flex items-center gap-2 text-[10px] text-neutral-400 leading-relaxed text-left">
              <ShieldAlert size={12} className="text-emerald-500 shrink-0" />
              <span>Calculado automáticamente al confirmarse la salida (Check-Out) y consolidarse el pago final.</span>
            </div>
          </div>

          {/* Tabla de Reservaciones */}
          <div className="bg-neutral-900/40 border border-white/5 p-5 rounded-2xl shadow-lg flex flex-col">
            <h4 className="text-sm font-semibold text-sky-300 mb-4 flex items-center gap-1.5">
              <CalendarDays size={16} />
              Historial de Reservas y Estados
            </h4>

            <div className="overflow-x-auto border border-white/5 rounded-xl shadow-inner">
              <table className="w-full text-xs text-left">
                <thead className="bg-neutral-900/70 uppercase text-sky-400 font-semibold tracking-wider border-b border-white/10">
                  <tr>
                    <th className="px-3 py-2.5">Código</th>
                    <th className="px-3 py-2.5">Huésped</th>
                    <th className="px-3 py-2.5">Costo Estadía</th>
                    <th className="px-3 py-2.5">Garantía</th>
                    <th className="px-3 py-2.5 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-neutral-200">
                  {reservations.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-3 py-6 text-center text-neutral-500 italic">No hay historial de estancias registradas.</td>
                    </tr>
                  ) : (
                    reservations.map(res => (
                      <tr key={res.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-3 py-3 font-bold text-white tracking-wide">{res.reservationNumber}</td>
                        <td className="px-3 py-3">
                          <div className="font-semibold">{res.guest.name}</div>
                          <div className="text-[9px] text-neutral-500 mt-0.5">{res.guest.documentId}</div>
                        </td>
                        <td className="px-3 py-3 font-semibold text-neutral-300">${res.totalStayCost.toFixed(2)} USD</td>
                        <td className="px-3 py-3">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            res.depositPaid ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                          }`}>
                            {res.depositPaid ? '✅ Pagado' : '❌ Pendiente'}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                            res.status === 'completada' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            res.status === 'activa' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' :
                            'bg-orange-500/10 text-orange-400 border border-orange-500/20'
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
      )}
    </div>
  );
}