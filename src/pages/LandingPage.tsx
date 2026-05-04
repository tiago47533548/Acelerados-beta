import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Brain, Clock, Zap, ArrowRight, Star, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { auth } from '../lib/firebase';
import Logo from '../components/Logo';

export default function LandingPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        navigate('/app');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-fondo overflow-hidden relative font-nunito">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-rojo/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-0 w-[600px] h-[600px] bg-blue-100/40 rounded-full -translate-x-1/2 -translate-y-1/2 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-yellow-100/30 rounded-full translate-y-1/2 blur-[80px] pointer-events-none" />

      {/* Navigation */}
      <nav className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 flex justify-between items-center relative z-20">
        <Logo size="sm" className="sm:hidden" />
        <Logo size="md" className="hidden sm:flex" />
        <div className="flex items-center gap-4 sm:gap-6">
          <Link 
            to="/login" 
            className="hidden sm:block text-slate-500 font-bold text-xs uppercase tracking-widest hover:text-slate-900 transition-colors"
          >
            Soporte
          </Link>
          <Link 
            to="/login" 
            className="bg-slate-900 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg sm:rounded-xl font-bold text-[10px] sm:text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
          >
            Ingresar
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container mx-auto px-6 pt-16 pb-24 flex flex-col items-center text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 bg-rojo/5 text-rojo px-4 py-2 rounded-full mb-10 border border-rojo/10"
        >
          <Star size={14} fill="currentColor" />
          <span className="text-[10px] uppercase font-black tracking-[0.2em]">IA Pedagógica Argentina</span>
        </motion.div>

        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-4xl sm:text-6xl md:text-8xl font-fredoka text-slate-900 mb-8 tracking-tight leading-[1.1] max-w-5xl"
        >
          Aliado pedagógico para la <br className="hidden md:block" />
          <span className="text-rojo">neurodiversidad.</span>
        </motion.h1>
        
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="max-w-2xl text-lg sm:text-xl text-slate-500 mb-12 font-medium px-4"
        >
          Generá actividades personalizadas para niños con TDAH y TEA en segundos.
          Nuestra IA adapta el contenido a las necesidades únicas de cada aula.
        </motion.p>

        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex gap-4 px-4 w-full sm:w-auto"
        >
          <Link 
            to="/login" 
            className="group flex flex-1 sm:flex-none items-center justify-center gap-3 bg-rojo text-white font-baloo px-6 sm:px-10 py-4 sm:py-5 rounded-xl text-lg sm:text-xl shadow-lg shadow-rojo/20 hover:opacity-90 transition-all uppercase tracking-widest font-bold"
          >
            <span>Empezar ahora</span>
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </div>

      {/* How it works */}
      <div className="bg-white border-y border-slate-100 py-16 sm:py-24 relative z-10">
        <div className="container mx-auto px-6">
          <div className="flex flex-col items-center mb-12 sm:mb-16">
            <h2 className="text-[10px] sm:text-sm font-righteous text-rojo tracking-[0.3em] uppercase mb-4 text-center">Metodología</h2>
            <h3 className="text-3xl sm:text-4xl font-fredoka text-slate-900 text-center">¿Cómo funciona?</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12 max-w-6xl mx-auto">
            {[
              { icon: <Sparkles className="text-rojo" size={32} />, title: "Elegís el estímulo", desc: "Seleccioná los intereses de tu alumno para asegurar su conexión." },
              { icon: <Users className="text-slate-400" size={32} />, title: "Marcás recursos", desc: "Indica qué materiales tenés disponibles hoy en el aula." },
              { title: "La IA crea todo", icon: <div className="text-rojo font-bold text-2xl">✨</div>, desc: "Generamos propuestas pedagógicas con pictogramas y audio." }
            ].map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center p-6 sm:p-8 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="mb-6 w-14 h-14 sm:w-16 sm:h-16 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center">{step.icon}</div>
                <h4 className="text-lg font-baloo text-slate-900 mb-3 uppercase tracking-tight">{step.title}</h4>
                <p className="text-slate-500 font-nunito text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Neurodiversity Sections */}
      <div className="py-24">
        <div className="container mx-auto px-6 grid md:grid-cols-2 gap-8 max-w-5xl">
          <div className="bg-white p-10 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-4xl mb-6">🧠</div>
            <h3 className="text-2xl font-fredoka text-slate-900 mb-4 tracking-tight">TDAH</h3>
            <ul className="text-slate-400 font-nunito space-y-4 text-sm font-medium">
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-rojo rounded-full" /> Enfoque en la dopamina del estímulo</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-rojo rounded-full" /> Instrucciones cortas y claras</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-rojo rounded-full" /> Movimiento integral regulado</li>
            </ul>
          </div>
          <div className="bg-white p-10 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-4xl mb-6">🧩</div>
            <h3 className="text-2xl font-fredoka text-slate-900 mb-4 tracking-tight">TEA</h3>
            <ul className="text-slate-400 font-nunito space-y-4 text-sm font-medium">
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-rojo rounded-full" /> Anticipación visual obligatoria</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-rojo rounded-full" /> Pictogramas ARASAAC integrales</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-rojo rounded-full" /> Reducción de carga sensorial</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-24 mt-auto">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-start gap-16">
          <div className="flex flex-col items-start gap-6">
            <Logo size="lg" className="text-white" />
            <p className="text-slate-500 text-sm max-w-xs font-medium">
              Potenciando la educación inclusiva con tecnología inteligente hecha para docentes argentinos.
            </p>
          </div>
          <div className="flex flex-col items-center md:items-end gap-2">
            <div className="font-baloo text-3xl tracking-widest text-rojo">Desarrollo de Acelerados</div>
            <div className="font-nunito text-slate-500 text-[10px] tracking-[0.2em] uppercase">© 2026 • Todos los derechos reservados</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
