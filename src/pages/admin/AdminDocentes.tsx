import { useState } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { db } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Plus, Search, Mail, School, Trash2 } from 'lucide-react';

export default function AdminDocentes() {
  const [docentesValue] = useCollection(collection(db, 'usuarios'));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const docentes = docentesValue?.docs.map(d => ({ id: d.id, ...d.data() })) || [];

  const handleAdd = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    const data = {
      nombre: e.target.nombre.value,
      email: e.target.email.value,
      escuela: e.target.escuela.value,
      rol: 'docente',
      activo: true,
      createdAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, 'usuarios'), data);
      setIsModalOpen(false);
    } catch (err) {
      alert("Error al crear docente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-fredoka text-texto">Gestión de Docentes</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-rojo text-white px-6 py-3 rounded-btn font-baloo shadow-lg hover:scale-105 transition-all"
        >
          <Plus />
          <span>NUEVO DOCENTE</span>
        </button>
      </div>

      <div className="bg-white rounded-card shadow-sm p-8 overflow-hidden">
        <div className="flex items-center gap-4 bg-gray-50 px-6 py-4 rounded-2xl mb-8">
          <Search size={20} className="text-gray-400" />
          <input 
            type="text" 
            placeholder="Buscar por nombre, email o escuela..." 
            className="bg-transparent border-none outline-none font-nunito flex-1"
          />
        </div>

        <table className="w-full text-left font-nunito">
          <thead>
            <tr className="border-b border-gray-100 text-gray-400 text-sm uppercase tracking-wider font-righteous">
              <th className="py-4 font-normal">Nombre</th>
              <th className="py-4 font-normal">Email</th>
              <th className="py-4 font-normal">Escuela</th>
              <th className="py-4 font-normal">Estado</th>
              <th className="py-4 font-normal text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {docentes.map((d: any) => (
              <tr key={d.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                <td className="py-4 font-bold">{d.nombre}</td>
                <td className="py-4 text-gray-500 flex items-center gap-2"><Mail size={14} /> {d.email}</td>
                <td className="py-4 text-gray-500 flex items-center gap-2"><School size={14} /> {d.escuela}</td>
                <td className="py-4">
                  <span className="bg-verde/10 text-verde px-3 py-1 rounded-full text-xs font-bold uppercase">Activo</span>
                </td>
                <td className="py-4 text-right">
                  <button className="p-2 text-gray-300 hover:text-rojo transition-colors"><Trash2 size={20} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {docentes.length === 0 && (
          <div className="py-12 text-center text-gray-300">No hay docentes registrados.</div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-texto/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="bg-white w-full max-w-lg rounded-[32px] p-10 shadow-2xl relative z-10">
            <h2 className="text-2xl font-fredoka text-rojo mb-6">Nuevo Docente</h2>
            <form onSubmit={handleAdd} className="space-y-6">
              <div>
                <label className="block text-gray-400 font-righteous text-[10px] mb-2 uppercase">Nombre Completo</label>
                <input name="nombre" required className="w-full bg-gray-50 p-4 rounded-xl outline-none focus:ring-2 focus:ring-rojo" />
              </div>
              <div>
                <label className="block text-gray-400 font-righteous text-[10px] mb-2 uppercase">Email</label>
                <input name="email" type="email" required className="w-full bg-gray-50 p-4 rounded-xl outline-none focus:ring-2 focus:ring-rojo" />
              </div>
              <div>
                <label className="block text-gray-400 font-righteous text-[10px] mb-2 uppercase">Escuela / Institución</label>
                <input name="escuela" required className="w-full bg-gray-50 p-4 rounded-xl outline-none focus:ring-2 focus:ring-rojo" />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 font-baloo text-gray-400"
                >
                  CANCELAR
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="flex-1 bg-azul text-white font-baloo py-4 rounded-btn shadow-lg"
                >
                  {loading ? 'CREANDO...' : 'CREAR CUENTA'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
