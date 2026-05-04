import AppLayout from '../components/AppLayout';
import { Sparkles, Calendar, ArrowRight, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from '../lib/firebase';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';

export default function Dashboard() {
  const [user] = useAuthState(auth);
  const [activitiesValue] = useCollection(
    user ? query(
      collection(db, 'actividades'),
      where('docenteId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(2)
    ) : null
  );

  const activities = activitiesValue?.docs.map(doc => ({ id: doc.id, ...doc.data() })) || [];

  return (
    <AppLayout>
      <header className="mb-10">
        <h1 className="text-3xl font-fredoka text-slate-900 mb-1">¡Hola, {user?.displayName || 'Docente'}!</h1>
        <p className="text-lg text-slate-500 font-nunito">¿Qué actividad creamos hoy?</p>
      </header>

      <motion.div 
        whileHover={{ scale: 1.005 }}
        whileTap={{ scale: 0.995 }}
        className="mb-12"
      >
        <Link 
          to="/app/nueva-actividad" 
          className="block bg-rojo text-white p-8 rounded-xl shadow-sm relative overflow-hidden group border border-slate-200"
        >
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <Sparkles className="w-8 h-8" />
              <span className="font-baloo text-xl tracking-tight uppercase">CREAR NUEVA ACTIVIDAD</span>
            </div>
            <p className="max-w-md font-nunito text-white/90 text-sm">
              Contestá 3 preguntas rápidas y generá propuestas pedagógicas automáticas para tu alumno.
            </p>
          </div>
          <div className="absolute top-1/2 right-10 -translate-y-1/2 bg-white/20 p-3 rounded-lg group-hover:translate-x-1 transition-transform">
            <ArrowRight size={24} />
          </div>
        </Link>
      </motion.div>

      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-slate-400 font-semibold text-xs uppercase tracking-widest">Mis últimas actividades</h2>
          <Link to="/app/mis-actividades" className="text-rojo font-nunito text-sm font-semibold hover:underline">Ver todas</Link>
        </div>

        {activities.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center flex flex-col items-center">
            <div className="text-4xl mb-4 opacity-30">📋</div>
            <p className="text-slate-400 font-nunito mb-6 text-sm">Aún no creaste actividades.</p>
            <Link to="/app/nueva-actividad" className="text-rojo font-baloo text-sm font-bold uppercase tracking-widest">¡Empezar ahora!</Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {activities.map((act: any) => (
              <div key={act.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow border-l-4 border-l-rojo flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-baloo text-lg text-slate-900 leading-tight">{act.actividad1?.nombre || 'Actividad sin nombre'}</h3>
                    <div className="flex gap-2">
                      <span className="bg-slate-50 text-slate-500 font-righteous text-[10px] px-2 py-0.5 rounded uppercase border border-slate-100">{act.estimulos?.[0]}</span>
                    </div>
                  </div>
                  <p className="text-slate-500 font-nunito text-xs mb-4 line-clamp-2 leading-relaxed">
                    {act.actividad1?.objetivo}
                  </p>
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
                  <span className="text-[10px] text-slate-400 font-medium font-nunito">
                    {act.createdAt?.toDate().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                  <div className="flex gap-3">
                    <button className="text-slate-300 hover:text-slate-500 transition-colors">
                      <Volume2 size={18} />
                    </button>
                    <Link 
                      to={`/app/resultado?id=${act.id}`} 
                      className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-all"
                    >
                      VER
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </AppLayout>
  );
}
