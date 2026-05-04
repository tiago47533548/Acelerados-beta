import { useCollection } from 'react-firebase-hooks/firestore';
import { db } from '../../lib/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Users, Sparkles, Calendar, Heart } from 'lucide-react';

export default function AdminDashboard() {
  const [docentesValue] = useCollection(collection(db, 'usuarios'));
  const [actividadesValue] = useCollection(collection(db, 'actividades'));
  const [recentValue] = useCollection(query(collection(db, 'actividades'), orderBy('createdAt', 'desc'), limit(5)));

  const stats = [
    { label: 'Total Docentes', value: docentesValue?.size || 0, icon: <Users />, color: 'text-azul', bg: 'bg-azul/10' },
    { label: 'Actividades Generadas', value: actividadesValue?.size || 0, icon: <Sparkles />, color: 'text-verde', bg: 'bg-verde/10' },
    { label: 'Agendadas hoy', value: 0, icon: <Calendar />, color: 'text-naranja', bg: 'bg-naranja/10' },
    { label: 'Favoritas', value: 0, icon: <Heart />, color: 'text-rosa', bg: 'bg-rosa/10' },
  ];

  const recent = recentValue?.docs.map(d => ({ id: d.id, ...d.data() })) || [];

  return (
    <div>
      <h1 className="text-3xl font-fredoka text-texto mb-8">Resumen General</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-card shadow-sm flex items-center gap-6">
            <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-gray-400 font-righteous text-[11px] tracking-widest uppercase">{stat.label}</p>
              <p className="text-3xl font-baloo">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-card shadow-sm p-8">
        <h2 className="text-xl font-baloo mb-6">Actividades recientes</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-nunito">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 text-sm uppercase tracking-wider font-righteous">
                <th className="py-4 font-normal">Docente</th>
                <th className="py-4 font-normal">Actividad</th>
                <th className="py-4 font-normal">Habilidad</th>
                <th className="py-4 font-normal text-right">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((act: any) => (
                <tr key={act.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="py-4 font-bold">{act.docenteNombre}</td>
                  <td className="py-4 text-gray-600">{act.actividad1?.nombre}</td>
                  <td className="py-4">
                    <span className="bg-azul/5 text-azul px-3 py-1 rounded-full text-xs font-bold uppercase">{act.habilidad}</span>
                  </td>
                  <td className="py-4 text-right text-gray-400 text-sm">
                    {act.createdAt?.toDate().toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {recent.length === 0 && (
            <div className="py-12 text-center text-gray-400 italic">No hay actividades recientes para mostrar.</div>
          )}
        </div>
      </div>
    </div>
  );
}
