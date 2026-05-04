import React, { useState, useCallback, useEffect } from 'react';
import { Volume2, Pause } from 'lucide-react';
import { cn } from '../lib/utils';

interface AudioPlayerProps {
  texto: string;
  label?: string;
  variant?: 'button' | 'fab';
  velocidad?: number;
  className?: string;
}

export function AudioPlayer({ 
  texto, 
  label = 'ESCUCHAR', 
  variant = 'button',
  velocidad = 0.9,
  className
}: AudioPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported('speechSynthesis' in window);
  }, []);

  const handleToggle = useCallback(() => {
    if (!supported) {
      alert('Tu navegador no soporta audio. Usá Chrome para esta función.');
      return;
    }
    
    if (playing) {
      window.speechSynthesis.cancel();
      setPlaying(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = 'es-AR';
    utterance.rate = velocidad;
    utterance.pitch = 1.0;
    
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      
      // Intentar encontrar una voz femenina en español
      // Buscamos nombres comunes de voces femeninas o el término 'female'
      const femaleKeywords = ['female', 'femenina', 'google español', 'monica', 'sabina', 'helena', 'zira', 'lucia'];
      const femaleVoice = voices.find(v => 
        v.lang.startsWith('es') && 
        femaleKeywords.some(key => v.name.toLowerCase().includes(key))
      );

      const arVoice = voices.find(v => v.lang === 'es-AR');
      const esVoice = voices.find(v => v.lang.startsWith('es'));
      
      utterance.voice = femaleVoice || arVoice || esVoice || null;
    };
    
    if (window.speechSynthesis.getVoices().length) {
      loadVoices();
    } else {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    
    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => setPlaying(false);
    
    setPlaying(true);
    window.speechSynthesis.speak(utterance);
  }, [texto, playing, supported, velocidad]);

  if (variant === 'fab') {
    return (
      <div className="fixed bottom-6 right-6 flex flex-col items-center gap-2 z-50 no-print">
        {playing && (
          <span className="bg-white px-3 py-1 rounded-full text-[10px] font-bold text-rojo shadow-sm animate-bounce border border-rojo/10">
            Escuchando...
          </span>
        )}
        <button 
          onClick={handleToggle} 
          className={cn(
            "w-16 h-16 rounded-full bg-rojo text-white flex items-center justify-center shadow-xl hover:scale-110 active:scale-95 transition-transform",
            className
          )}
          title={label}
        >
          {playing ? <Pause size={28} /> : <Volume2 size={28} />}
        </button>
        {!playing && (
          <span className="bg-slate-900 text-white px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest opacity-0 hover:opacity-100 transition-opacity">
            {label}
          </span>
        )}
      </div>
    );
  }

  return (
    <button 
      onClick={handleToggle} 
      className={cn(
        "font-baloo flex items-center gap-2 rounded-btn px-5 py-2.5 text-sm transition-all shadow-sm no-print",
        playing ? "bg-naranja text-white" : "bg-amarillo text-texto hover:bg-opacity-90",
        className
      )}
    >
      {playing ? <Pause size={18} /> : <Volume2 size={18} />}
      <span>{playing ? "PAUSAR" : label}</span>
    </button>
  );
}
