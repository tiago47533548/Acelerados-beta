import { useState } from 'react';
import { DEFAULT_SYSTEM_PROMPT } from '../../lib/constants';

export default function AdminConfig() {
  const [prompt, setPrompt] = useState(DEFAULT_SYSTEM_PROMPT);

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-fredoka text-texto mb-8">Configuración del Sistema</h1>
      
      <div className="bg-white rounded-card shadow-sm p-8 space-y-10">
        <section>
          <h2 className="text-xl font-baloo mb-4 text-azul">Prompt de IA Pedagógica</h2>
          <p className="text-sm text-gray-400 font-nunito mb-4">Este es el cerebro de ACELERADOS. Define cómo se generan las actividades siguiendo principios de TDAH/TEA.</p>
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full h-96 bg-gray-50 p-6 rounded-2xl font-mono text-xs border border-gray-100 focus:ring-2 focus:ring-rojo outline-none"
          />
          <div className="flex gap-4 mt-6">
            <button className="bg-rojo text-white px-8 py-3 rounded-btn font-baloo">GUARDAR CAMBIOS</button>
            <button onClick={() => setPrompt(DEFAULT_SYSTEM_PROMPT)} className="text-gray-400 font-baloo">RESTAURAR ORIGINAL</button>
          </div>
        </section>

        <section className="grid md:grid-cols-2 gap-8 pt-10 border-t border-gray-50">
          <div>
            <h2 className="text-xl font-baloo mb-4 text-azul">Configuración de Voz (TTS)</h2>
            <div className="space-y-4 font-nunito">
              <label className="block">
                <span className="text-xs text-gray-400 tracking-widest font-righteous uppercase">Velocidad</span>
                <input type="range" min="0.5" max="1.5" step="0.1" defaultValue="0.9" className="w-full accent-rojo" />
              </label>
              <label className="block">
                <span className="text-xs text-gray-400 tracking-widest font-righteous uppercase">Voz Preferida</span>
                <select className="w-full bg-gray-50 p-3 rounded-xl">
                  <option>Español (Argentina) - es-AR</option>
                  <option>Español (Standard)</option>
                </select>
              </label>
            </div>
          </div>
          
          <div>
            <h2 className="text-xl font-baloo mb-4 text-azul">Pictogramas (ARASAAC)</h2>
            <div className="space-y-4 font-nunito">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                <span>Mostrar apoyo visual</span>
                <div className="w-12 h-6 bg-verde rounded-full relative"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" /></div>
              </div>
              <label className="block">
                <span className="text-xs text-gray-400 tracking-widest font-righteous uppercase">Tamaño de imagen</span>
                <select className="w-full bg-gray-50 p-3 rounded-xl text-sm">
                  <option>Pequeño (60px)</option>
                  <option selected>Mediano (80px)</option>
                  <option>Grande (120px)</option>
                </select>
              </label>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
