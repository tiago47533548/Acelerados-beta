import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ArrowRight, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { generateActivities } from '../services/aiService';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const STEPS = ['ESTÍMULO', 'RECURSOS', 'HABILIDAD'];

const STIMULI = [
  { id: 'deportes', label: 'Deportes', emoji: '🏃', color: 'bg-rojo' },
  { id: 'agricultura', label: 'Agricultura', emoji: '🌱', color: 'bg-verde' },
  { id: 'artes', label: 'Artes Visuales', emoji: '🎨', color: 'bg-violeta' },
  { id: 'danza', label: 'Danza', emoji: '💃', color: 'bg-rosa' },
  { id: 'musica', label: 'Música', emoji: '🎵', color: 'bg-naranja' },
  { id: 'robotica', label: 'Robótica', emoji: '🤖', color: 'bg-azul' },
];

const RESOURCES = [
  '✏️ Lápices y marcadores', '✂️ Tijeras y pegamento', '📄 Papel y cartón', '🎨 Cartulinas',
  '🖌️ Pinturas', '🖍️ Crayones', '🏺 Arcilla', '🪴 Macetas', '🍃 Patio',
  '💻 Tablet', '📽️ Proyector', '🎵 Música', '⚽ Pelotas', '⭕ Aros',
  '📅 Agenda visual', '🃏 Pictogramas'
];

const SKILLS = [
  { id: 'comunicacion', label: 'Comunicación', emoji: '💬', color: 'bg-azul' },
  { id: 'equipo', label: 'Trabajo en equipo', emoji: '🤝', color: 'bg-verde' },
  { id: 'emocional', label: 'Expresión emocional', emoji: '❤️', color: 'bg-rojo' },
  { id: 'organizacion', label: 'Organización', emoji: '📋', color: 'bg-naranja' },
  { id: 'error', label: 'Tolerancia al error', emoji: '💪', color: 'bg-violeta' },
  { id: 'escucha', label: 'Escucha activa', emoji: '👂', color: 'bg-amarillo' },
  { id: 'creatividad', label: 'Creatividad', emoji: '💡', color: 'bg-rosa' },
];

export default function ActivityWizard() {
  const [step, setStep] = useState(0);
  const [selectedStimuli, setSelectedStimuli] = useState<string[]>([]);
  const [selectedResources, setSelectedResources] = useState<string[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('Analizando variables...');
  const navigate = useNavigate();

  const handleStimulusToggle = (id: string) => {
    if (selectedStimuli.includes(id)) {
      setSelectedStimuli(prev => prev.filter(s => s !== id));
    } else if (selectedStimuli.length < 2) {
      setSelectedStimuli(prev => [...prev, id]);
    }
  };

  const handleResourceToggle = (res: string) => {
    setSelectedResources(prev => 
      prev.includes(res) ? prev.filter(r => r !== res) : [...prev, res]
    );
  };

  const generate = async () => {
    setLoading(true);
    const textOptions = [
      "Leyendo el estímulo elegido...",
      "Revisando los recursos disponibles...",
      "Creando actividades especiales...",
      "¡Ya casi está!"
    ];
    let i = 0;
    const interval = setInterval(() => {
      setLoadingText(textOptions[i % textOptions.length]);
      i++;
    }, 2000);

    try {
      const result = await generateActivities(selectedStimuli, selectedResources, selectedSkill);
      
      const docRef = await addDoc(collection(db, 'actividades'), {
        docenteId: auth.currentUser?.uid,
        docenteNombre: auth.currentUser?.displayName || 'Docente',
        estimulos: selectedStimuli,
        recursos: selectedResources,
        habilidad: selectedSkill,
        actividad1: result.actividad1,
        actividad2: result.actividad2,
        guardada: false,
        createdAt: serverTimestamp()
      });

      navigate(`/app/resultado?id=${docRef.id}`);
    } catch (err) {
      console.error(err);
      alert("Hubo un error al generar las actividades. Por favor intenta de nuevo.");
      setLoading(false);
    } finally {
      clearInterval(interval);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen bg-fondo flex flex-col items-center justify-center p-6 text-center">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-6xl font-fredoka text-rojo mb-12"
        >
          ACELERADOS
        </motion.div>
        
        <Loader2 className="animate-spin text-rojo mb-8" size={64} />
        <motion.p 
          key={loadingText}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-baloo text-texto"
        >
          {loadingText}
        </motion.p>
        
        <div className="w-64 h-3 bg-gray-200 rounded-full mt-12 overflow-hidden">
          <motion.div 
            className="h-full bg-rojo"
            animate={{ x: [-256, 256] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
          />
        </div>
      </div>
    );
  }

  return (
    <AppLayout>
      {/* Progress Bar */}
      <div className="max-w-xl mx-auto mb-16 px-4">
        <div className="flex justify-between items-center relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-100 -translate-y-1/2 z-0" />
          <div 
            className="absolute top-1/2 left-0 h-0.5 bg-rojo -translate-y-1/2 z-0 transition-all duration-500" 
            style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
          />
          
          {STEPS.map((label, i) => (
            <div key={label} className="relative z-10 flex flex-col items-center">
              <div 
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center font-baloo text-sm transition-all duration-500 border-2",
                  i < step ? "bg-rojo border-rojo text-white" : i === step ? "bg-white border-rojo text-rojo" : "bg-white border-slate-100 text-slate-300"
                )}
              >
                {i < step ? <Check size={18} /> : i + 1}
              </div>
              <span className={cn(
                "mt-2 font-righteous text-[9px] tracking-widest uppercase",
                i <= step ? "text-slate-900" : "text-slate-300"
              )}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -20, opacity: 0 }}
          className="max-w-2xl mx-auto text-center"
        >
          {step === 0 && (
            <section>
              <h1 className="text-3xl font-fredoka text-slate-900 mb-2 tracking-tight">¿Qué le gusta hacer?</h1>
              <p className="text-slate-400 font-nunito mb-12 text-sm">Podés elegir hasta 2 opciones</p>
              
              <div className="grid grid-cols-2 gap-6">
                {STIMULI.map(item => {
                  const isSelected = selectedStimuli.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleStimulusToggle(item.id)}
                      className={cn(
                        "relative h-32 rounded-xl transition-all overflow-hidden border-2 flex flex-col items-center justify-center gap-2",
                        isSelected 
                          ? "border-rojo bg-rojo/5 shadow-md" 
                          : "border-slate-200 bg-white hover:border-slate-300"
                      )}
                    >
                      <span className="text-4xl">{item.emoji}</span>
                      <span className={cn(
                        "font-baloo text-sm font-bold uppercase tracking-wide transition-colors",
                        isSelected ? "text-rojo" : "text-slate-400"
                      )}>{item.label}</span>
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-5 h-5 bg-rojo rounded-full flex items-center justify-center text-white">
                          <Check size={12} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {step === 1 && (
            <section>
              <h1 className="text-3xl font-fredoka text-slate-900 mb-2 tracking-tight">¿Qué materiales tenés hoy?</h1>
              <p className="text-slate-400 font-nunito mb-12 text-sm">Seleccioná los que esten disponibles en el aula</p>
              
              <div className="flex flex-wrap justify-center gap-3">
                {RESOURCES.map(res => {
                  const isSelected = selectedResources.includes(res);
                  return (
                    <button
                      key={res}
                      onClick={() => handleResourceToggle(res)}
                      className={cn(
                        "px-4 py-2 rounded-lg font-nunito text-xs font-bold transition-all border",
                        isSelected 
                          ? "bg-rojo text-white border-rojo shadow-sm" 
                          : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                      )}
                    >
                      {res}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {step === 2 && (
            <section>
              <h1 className="text-3xl font-fredoka text-slate-900 mb-2 tracking-tight">¿Qué habilidad priorizamos?</h1>
              <p className="text-slate-400 font-nunito mb-12 text-sm">Elegí una meta pedagógica para hoy</p>
              
              <div className="grid grid-cols-2 gap-6">
                {SKILLS.map(item => {
                  const isSelected = selectedSkill === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setSelectedSkill(item.id)}
                      className={cn(
                        "relative h-28 rounded-xl transition-all overflow-hidden border-2 flex flex-col items-center justify-center gap-2",
                        isSelected 
                          ? "border-rojo bg-rojo/5 shadow-md scale-[1.02]" 
                          : "border-slate-200 bg-white hover:border-slate-300"
                      )}
                    >
                      <span className="text-3xl">{item.emoji}</span>
                      <span className={cn(
                        "font-baloo text-sm font-bold uppercase tracking-wide transition-colors",
                        isSelected ? "text-rojo" : "text-slate-400"
                      )}>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <div className="mt-16 flex justify-between gap-6 pb-12">
            {step > 0 && (
              <button 
                onClick={() => setStep(s => s - 1)}
                className="px-6 py-3 font-baloo text-lg text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest font-bold"
              >
                ← Volver
              </button>
            )}
            
            {step < 2 ? (
              <button 
                onClick={() => setStep(s => s + 1)}
                disabled={step === 0 ? selectedStimuli.length === 0 : selectedResources.length === 0}
                className="flex-1 flex items-center justify-center gap-2 bg-slate-900 text-white font-baloo py-3 rounded-lg text-lg shadow-sm disabled:opacity-20 transition-all hover:bg-slate-800"
              >
                <span>Siguiente</span>
                <ArrowRight size={20} />
              </button>
            ) : (
              <button 
                onClick={generate}
                disabled={!selectedSkill}
                className="flex-1 bg-rojo text-white font-baloo py-4 rounded-lg text-xl shadow-lg shadow-rojo/10 transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-20"
              >
                ✨ Generar actividades
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </AppLayout>
  );
}
