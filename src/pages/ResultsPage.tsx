import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import { motion } from 'motion/react';
import { ChevronDown, ChevronUp, Save, Printer, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { db } from '../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Pictogram } from '../components/Pictogram';
import { AudioPlayer } from '../components/AudioPlayer';
import { cn } from '../lib/utils';

export default function ResultsPage() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (id) {
      getDoc(doc(db, 'actividades', id)).then(docSnap => {
        if (docSnap.exists()) {
          setData(docSnap.data());
          setSaved(docSnap.data().guardada);
        }
        setLoading(false);
      });
    }
  }, [id]);

  const toggleSave = async () => {
    if (!id) return;
    await updateDoc(doc(db, 'actividades', id), { guardada: !saved });
    setSaved(!saved);
  };

  if (loading) return <AppLayout><div className="text-center font-baloo text-2xl pt-20 animate-pulse">Cargando actividades...</div></AppLayout>;
  if (!data) return <AppLayout><div className="text-center font-baloo text-2xl pt-20">No se encontró la actividad.</div></AppLayout>;

  return (
    <AppLayout>
      <header className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="flex items-center gap-2 text-slate-900 font-fredoka text-3xl mb-3">
            <span>Actividades generadas</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.estimulos.map((s: string) => (
              <span key={s} className="bg-slate-100 text-slate-600 font-righteous text-[10px] px-2 py-0.5 rounded uppercase border border-slate-200">{s}</span>
            ))}
            <span className="bg-rojo/10 text-rojo font-righteous text-[10px] px-2 py-0.5 rounded uppercase border border-rojo/20">{data.habilidad}</span>
          </div>
        </div>
        
        <Link 
          to="/app/nueva-actividad" 
          className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 font-baloo px-5 py-2 rounded-lg hover:bg-slate-50 transition-all text-sm font-semibold"
        >
          <ArrowLeft size={18} />
          <span>NUEVA ACTIVIDAD</span>
        </Link>
      </header>

      <div className="space-y-12">
        <ActivityCard activity={data.actividad1} num={1} color="slate" />
        <ActivityCard activity={data.actividad2} num={2} color="slate" />
      </div>

      <div className="mt-12 flex justify-center gap-4 no-print pb-20">
        <button 
          onClick={toggleSave}
          className={cn(
            "flex items-center gap-2 font-baloo px-6 py-3 rounded-lg text-lg shadow-sm transition-all border",
            saved 
              ? "bg-verde text-white border-verde" 
              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
          )}
        >
          {saved ? <CheckCircle2 size={24} /> : <Save size={24} />}
          <span>{saved ? "GUARDADA" : "GUARDAR"}</span>
        </button>
        
        <button 
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-rojo text-white font-baloo px-6 py-3 rounded-lg text-lg shadow-sm hover:opacity-90 transition-all"
        >
          <Printer size={24} />
          <span>IMPRIMIR</span>
        </button>
      </div>

      <AudioPlayer 
        texto={`He preparado estas actividades para vos. Vamos a ver la primera: ${data.actividad1.nombre}. Y la segunda: ${data.actividad2.nombre}.`}
        variant="fab"
        label="Voz Guía"
      />
    </AppLayout>
  );
}

function ActivityCard({ activity, num, color }: { activity: any, num: number, color: 'naranja' | 'azul' | 'slate' }) {
  const [openSections, setOpenSections] = useState<string[]>(['Instrucciones', 'Objetivo']);

  const toggleSection = (id: string) => {
    setOpenSections(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const sections = [
    { id: 'Objetivo', title: 'Objetivo principal', icon: '🎯', content: activity.objetivo },
    { id: 'Materiales', title: 'Materiales necesarios', icon: '📦', content: (
      <ul className="space-y-2">
        {activity.materiales.map((m: string, i: number) => (
          <li key={i} className="flex items-center gap-2">
            <span className="text-verde">✓</span>
            <span>{m}</span>
          </li>
        ))}
      </ul>
    )},
    { id: 'Preparación', title: 'Preparación del aula', icon: '🏫', content: activity.preparacion },
    { id: 'Instrucciones', title: 'Instrucciones paso a paso', icon: '📋', content: (
      <div className="space-y-4">
        {activity.pasos.map((paso: any) => (
          <div key={paso.numero} className="flex gap-4 p-5 rounded-xl bg-slate-50/50 border border-slate-100">
            <Pictogram keyword={paso.palabraClave} showLabel size={64} />
            <div className="flex-1">
              <span className="font-baloo text-rojo text-[10px] font-bold uppercase tracking-widest">PASO {paso.numero}</span>
              <p className="font-nunito text-slate-800 text-sm mt-1">{paso.texto}</p>
              <p className="text-[10px] text-slate-400 mt-2 italic">Refuerzo visual: {paso.apoyoVisual}</p>
            </div>
          </div>
        ))}
      </div>
    )},
    { id: 'Movimiento', title: 'Momento de movimiento', icon: '🏃', content: activity.movimiento },
    { id: 'Atencion', title: 'Señal de atención sugerida', icon: '🤫', content: activity.señalAtencion },
    { id: 'Anticipacion', title: 'Anticipación y cierre', icon: '⏰', content: activity.anticipacion },
    { id: 'Valoracion', title: 'Valoración de logros', icon: '⭐', content: activity.valoracion },
    { id: 'Social', title: 'Componente social', icon: '👥', content: activity.componenteSocial },
    { id: 'Adaptacion', title: 'Adaptación si se complica', icon: '🆘', content: activity.adaptacion },
    { id: 'Consejo', title: 'Consejo para el docente', icon: '💡', content: activity.consejo },
  ];

  return (
    <motion.div 
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200"
    >
      <header className={cn(
        "p-10 text-white relative",
        color === 'naranja' ? "bg-naranja" : color === 'azul' ? "bg-azul" : "bg-slate-900"
      )}>
        <span className="font-righteous text-[10px] uppercase bg-white/20 px-2 py-0.5 rounded-full mb-4 inline-block tracking-widest">
          ACTIVIDAD {num}
        </span>
        <h3 className="text-3xl font-fredoka mb-4 tracking-tight leading-none">{activity.nombre}</h3>
        <div className="flex flex-wrap gap-6 font-baloo text-sm opacity-80 mb-6 uppercase tracking-wider">
          <span className="flex items-center gap-1.5"><ChevronDown size={14} className="rotate-270" /> {activity.duracion}</span>
          <span className="flex items-center gap-1.5"><ChevronDown size={14} className="rotate-270" /> {activity.agrupamiento}</span>
        </div>
        <div className="max-w-xs">
          <AudioPlayer texto={activity.textoCompleto} label="REPRODUCIR GUÍA" />
        </div>
      </header>

      <div className="p-6 md:p-10 space-y-2">
        {sections.map(section => (
          <div key={section.id} className="border-b border-slate-100 last:border-0 pb-2 last:pb-0">
            <button 
              onClick={() => toggleSection(section.id)}
              className="w-full flex items-center justify-between text-left py-4 group"
            >
              <div className="flex items-center gap-4">
                <span className="text-xl bg-slate-50 w-10 h-10 flex items-center justify-center rounded-lg border border-slate-100 group-hover:bg-slate-100 transition-colors">{section.icon}</span>
                <span className="font-baloo text-lg text-slate-800 group-hover:text-rojo transition-colors uppercase tracking-tight">{section.title}</span>
              </div>
              {openSections.includes(section.id) 
                ? <ChevronUp size={20} className="text-slate-300" /> 
                : <ChevronDown size={20} className="text-slate-300" />
              }
            </button>
            
            <div 
              className={cn(
                "pl-14 pr-4 pb-6 font-nunito text-slate-600 text-sm leading-relaxed overflow-hidden",
                !openSections.includes(section.id) && "hidden print:block"
              )}
            >
              {section.content}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
