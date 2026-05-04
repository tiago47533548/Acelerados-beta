import { useState } from 'react';
import AppLayout from '../components/AppLayout';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../lib/firebase';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, where, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, ExternalLink, Calendar as CalendarIcon, Volume2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SavedActivities() {
  const [user] = useAuthState(auth);
  const [filter, setFilter] = useState('Todos');
  
  const [activitiesValue] = useCollection(
    user ? query(
      collection(db, 'actividades'),
      where('docenteId', '==', user.uid),
      where('guardada', '==', true),
      orderBy('createdAt', 'desc')
    ) : null
  );

  const activities = activitiesValue?.docs.map(d => ({ id: d.id, ...d.data() })) || [];
  
  const filteredActivities = filter === 'Todos' 
    ? activities 
    : activities.filter((a: any) => a.estimulos.includes(filter.toLowerCase()) || a.habilidad.toLowerCase().includes(filter.toLowerCase()));

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Estás seguro de eliminar esta actividad?')) {
      await deleteDoc(doc(db, 'actividades', id));
    }
  };

  const chips = ['Todos', 'Deportes', 'Agricultura', 'Artes', 'Danza', 'Música', 'Robótica'];

  return (
    <AppLayout>
      <header className="mb-10">
        <h1 className="text-3xl font-fredoka text-slate-900 mb-1">Mis actividades</h1>
        <p className="text-sm text-slate-400 font-nunito">{activities.length} propuestas guardadas en tu biblioteca</p>
      </header>

      {/* Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-6 mb-8 no-scrollbar">
        {chips.map(c => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`px-4 py-1.5 rounded-lg font-baloo text-xs tracking-tight transition-all whitespace-nowrap border ${
              filter === c 
                ? 'bg-rojo border-rojo text-white shadow-sm' 
                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            {c.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="grid gap-4 pb-20">
        <AnimatePresence>
          {filteredActivities.length === 0 ? (
            <div className="bg-white p-20 rounded-xl border border-slate-200 text-center flex flex-col items-center">
              <div className="text-5xl mb-4 opacity-20">📭</div>
              <p className="text-slate-400 font-nunito text-sm italic">No se encontraron actividades con este filtro.</p>
            </div>
          ) : (
            filteredActivities.map((act: any) => (
              <motion.div
                key={act.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
              >
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-baloo text-lg text-slate-900 tracking-tight">{act.actividad1.nombre}</h3>
                    <div className="flex gap-1">
                      {act.estimulos.map((s: string) => (
                        <div key={s} className="w-2 h-2 rounded-full bg-rojo/30" title={s} />
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-4 text-[10px] font-nunito text-slate-400 uppercase tracking-widest font-bold">
                    <span className="flex items-center gap-1"><CalendarIcon size={12} /> {act.createdAt?.toDate().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    <span>Meta: <b className="text-rojo/70">{act.habilidad}</b></span>
                  </div>
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto">
                  <div className="flex gap-1">
                    <button className="p-2 text-slate-300 hover:text-slate-500 transition-colors">
                      <Volume2 size={20} />
                    </button>
                    <button 
                      onClick={() => handleDelete(act.id)}
                      className="p-2 text-slate-300 hover:text-rojo transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                  <Link 
                    to={`/app/resultado?id=${act.id}`}
                    className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-slate-900 text-white px-5 py-2 rounded-lg transition-all font-baloo text-xs font-bold tracking-widest"
                  >
                    <ExternalLink size={14} />
                    <span>VER DETALLE</span>
                  </Link>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
