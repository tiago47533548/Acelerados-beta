import React, { useState } from 'react';
import AppLayout from '../components/AppLayout';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../lib/firebase';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, where, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

export default function Agenda() {
  const [user] = useAuthState(auth);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch agenda items for current month
  const firstDay = startOfMonth(currentDate);
  const lastDay = endOfMonth(currentDate);
  
  const [agendaValue] = useCollection(
    user ? query(
      collection(db, 'agenda'),
      where('docenteId', '==', user.uid),
      where('fecha', '>=', Timestamp.fromDate(firstDay)),
      where('fecha', '<=', Timestamp.fromDate(lastDay)),
    ) : null
  );

  const [savedActivitiesValue] = useCollection(
    user ? query(
      collection(db, 'actividades'),
      where('docenteId', '==', user.uid),
      where('guardada', '==', true)
    ) : null
  );

  const agendaItems = agendaValue?.docs.map(d => ({ id: d.id, ...d.data() })) || [];
  const savedActivities = savedActivitiesValue?.docs.map(d => ({ id: d.id, ...d.data() })) || [];

  const days = eachDayOfInterval({ start: firstDay, end: lastDay });

  const selectedItems = agendaItems.filter((item: any) => 
    isSameDay(item.fecha.toDate(), selectedDate)
  );

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  const handleAddEvent = async (actId: string, notes: string) => {
    const activity = savedActivities.find((a: any) => a.id === actId);
    if (!activity) return;

    await addDoc(collection(db, 'agenda'), {
      docenteId: user?.uid,
      docenteNombre: user?.displayName || 'Docente',
      fecha: Timestamp.fromDate(selectedDate),
      actividadId: activity.id,
      actividadNombre: (activity as any).actividad1.nombre,
      estimulos: (activity as any).estimulos,
      habilidad: (activity as any).habilidad,
      notas: notes,
      createdAt: serverTimestamp()
    });
    setIsModalOpen(false);
  };

  return (
    <AppLayout>
      <header className="mb-10">
        <h1 className="text-3xl font-fredoka text-slate-900">Agenda</h1>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Calendar Grid */}
        <div className="flex-1 bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-xl font-baloo uppercase text-slate-900 tracking-tight">
              {format(currentDate, 'MMMM yyyy', { locale: es })}
            </h2>
            <div className="flex gap-1">
              <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><ChevronLeft size={20} /></button>
              <button onClick={handleNextMonth} className="p-2 hover:bg-slate-50 rounded-lg text-slate-400"><ChevronRight size={20} /></button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'].map(d => (
              <div key={d} className="text-center font-righteous text-[10px] text-slate-300 py-2 tracking-widest">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map(day => {
              const hasEvents = agendaItems.some((item: any) => isSameDay(item.fecha.toDate(), day));
              const isSelected = isSameDay(day, selectedDate);
              const isToday = isSameDay(day, new Date());
              
              return (
                <button
                  key={day.toString()}
                  onClick={() => setSelectedDate(day)}
                  className={cn(
                    "aspect-square rounded-lg flex flex-col items-center justify-center relative transition-all",
                    isSelected ? "bg-rojo text-white shadow-md shadow-rojo/20" : "hover:bg-slate-50",
                    isToday && !isSelected ? "text-rojo font-bold ring-2 ring-rojo/20 ring-inset" : "text-slate-700"
                  )}
                >
                  <span className="font-baloo text-lg">{format(day, 'd')}</span>
                  {hasEvents && (
                    <div className={cn(
                      "w-1 h-1 rounded-full absolute bottom-1.5",
                      isSelected ? "bg-white" : "bg-rojo"
                    )} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Panel */}
        <div className="w-full lg:w-[380px] flex flex-col gap-6">
          <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm flex-1">
            <h2 className="text-2xl font-fredoka text-slate-900 mb-1">
              {format(selectedDate, "d 'de' MMMM", { locale: es })}
            </h2>
            <p className="text-slate-400 font-nunito mb-8 uppercase text-[10px] tracking-widest font-bold">Actividades agendadas</p>

            <div className="space-y-4 mb-8">
              {selectedItems.length === 0 ? (
                <div className="text-center py-10 opacity-20">
                  <CalendarIcon size={40} className="mx-auto mb-4" />
                  <p className="font-nunito text-xs italic">Día libre.</p>
                </div>
              ) : (
                selectedItems.map((item: any) => (
                  <div key={item.id} className="p-4 bg-slate-50 rounded-lg border border-slate-100 border-l-4 border-l-rojo">
                    <h4 className="font-baloo text-base text-slate-900 leading-tight">{item.actividadNombre}</h4>
                    <div className="flex gap-1.5 mt-2">
                      {item.estimulos.map((s: string) => (
                        <span key={s} className="text-[9px] bg-white text-slate-500 px-2 py-0.5 rounded uppercase border border-slate-200 font-bold tracking-wider">{s}</span>
                      ))}
                    </div>
                    {item.notas && <p className="mt-2 text-[10px] text-slate-400 font-nunito line-clamp-2 italic leading-relaxed">"{item.notas}"</p>}
                    <Link to={`/app/resultado?id=${item.actividadId}`} className="text-[10px] text-rojo font-bold mt-3 inline-block hover:underline uppercase tracking-widest">Detalles →</Link>
                  </div>
                ))
              )}
            </div>

            <button 
              onClick={() => setIsModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white font-baloo py-3 rounded-lg shadow-sm hover:bg-slate-800 transition-all font-bold text-sm tracking-widest"
            >
              <Plus size={18} />
              <span>AGENDAR ACTIVIDAD</span>
            </button>
          </div>
        </div>
      </div>

      {/* Agenda Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-12">
          <div className="absolute inset-0 bg-texto/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white w-full max-w-lg rounded-xl p-10 shadow-xl relative z-10 border border-slate-200"
          >
            <h3 className="text-2xl font-fredoka text-slate-800 mb-6">Agendar actividad</h3>
            
            <form onSubmit={(e: any) => {
              e.preventDefault();
              handleAddEvent(e.target.activity.value, e.target.notes.value);
            }}>
              <div className="mb-6">
                <label className="block text-slate-400 font-righteous text-[10px] mb-2 uppercase tracking-widest font-bold">Actividad guardada</label>
                <select name="activity" required className="w-full bg-slate-50 p-4 border border-slate-100 rounded-lg outline-none focus:ring-1 focus:ring-rojo font-nunito text-sm">
                  {savedActivities.length === 0 ? (
                    <option disabled>No tenés actividades guardadas</option>
                  ) : (
                    savedActivities.map((a: any) => (
                      <option key={a.id} value={a.id}>{a.actividad1.nombre}</option>
                    ))
                  )}
                </select>
              </div>

              <div className="mb-8">
                <label className="block text-slate-400 font-righteous text-[10px] mb-2 uppercase tracking-widest font-bold">Notas del día (opcional)</label>
                <textarea 
                  name="notes"
                  className="w-full bg-slate-50 p-4 border border-slate-100 rounded-lg outline-none focus:ring-1 focus:ring-rojo font-nunito text-sm min-h-[100px]"
                  placeholder="Recordatorios para esta clase..."
                />
              </div>

              <div className="flex gap-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 font-baloo py-3 rounded-lg text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest text-xs font-bold"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={savedActivities.length === 0}
                  className="flex-1 bg-rojo text-white font-baloo py-3 rounded-lg font-bold shadow-md shadow-rojo/10 disabled:opacity-20 uppercase tracking-widest text-xs"
                >
                  Confirmar
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AppLayout>
  );
}
