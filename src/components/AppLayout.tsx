import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Sparkles, ClipboardList, Calendar, LogOut } from 'lucide-react';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { cn } from '../lib/utils';
import Logo from './Logo';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  
  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/');
  };

  const navItems = [
    { icon: <Home size={24} />, label: 'Inicio', path: '/app' },
    { icon: <Sparkles size={24} />, label: 'Nueva actividad', path: '/app/nueva-actividad' },
    { icon: <ClipboardList size={24} />, label: 'Mis actividades', path: '/app/mis-actividades' },
    { icon: <Calendar size={24} />, label: 'Agenda', path: '/app/agenda' },
  ];

  return (
    <div className="min-h-screen bg-fondo flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <header className="md:hidden bg-white border-b border-slate-200 p-4 sticky top-0 z-40 flex justify-between items-center">
        <Link to="/">
          <Logo size="sm" />
        </Link>
        <button 
          onClick={handleSignOut}
          className="p-2 text-slate-400 hover:text-rojo transition-colors"
        >
          <LogOut size={20} />
        </button>
      </header>

      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col p-8 gap-10 fixed h-full z-40">
        <Link to="/">
          <Logo size="sm" />
        </Link>
        
        <nav className="flex flex-col gap-2 flex-1">
          {navItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all font-medium text-sm",
                window.location.pathname === item.path 
                  ? "bg-slate-50 text-rojo" 
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              )}
            >
              <span className={cn(window.location.pathname === item.path ? "text-rojo" : "text-slate-400")}>
                {React.cloneElement(item.icon as React.ReactElement, { size: 20 })}
              </span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto pt-8 border-t border-slate-100">
          <button 
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-500 hover:text-rojo hover:bg-rojo/5 transition-all font-medium text-sm"
          >
            <LogOut size={20} className="text-slate-400" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Bottom Nav (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex justify-between items-center z-40 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)]">
        {navItems.map((item) => (
          <Link 
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center gap-1 transition-all",
              window.location.pathname === item.path ? "text-rojo" : "text-slate-400"
            )}
          >
            {React.cloneElement(item.icon as React.ReactElement, { size: 24 })}
            <span className="text-[9px] font-bold uppercase tracking-tighter">{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Content Area */}
      <main className="flex-1 md:ml-64 p-6 sm:p-8 md:p-12 mb-20 md:mb-0">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
