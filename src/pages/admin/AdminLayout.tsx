import { Link, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, HeartPulse, Settings, LogOut } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { cn } from '../../lib/utils';

export default function AdminLayout() {
  const navigate = useNavigate();
  
  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/');
  };

  const navItems = [
    { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/admin' },
    { icon: <Users size={20} />, label: 'Docentes', path: '/admin/docentes' },
    { icon: <HeartPulse size={20} />, label: 'Actividades', path: '/admin/actividades' },
    { icon: <Settings size={20} />, label: 'Configuración', path: '/admin/configuracion' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Admin Sidebar */}
      <aside className="w-64 bg-texto flex flex-col py-8 fixed h-full z-40 shadow-2xl">
        <div className="px-8 mb-12">
          <div className="text-white font-fredoka text-2xl tracking-tighter">ACELERADOS</div>
          <div className="text-rojo font-righteous text-[10px] tracking-widest mt-1">ADMIN PANEL</div>
        </div>
        
        <nav className="flex flex-col flex-1 px-4 gap-2">
          {navItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-nunito font-semibold",
                window.location.pathname === item.path 
                  ? "bg-rojo text-white shadow-lg shadow-rojo/20" 
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="px-4 mt-auto">
          <button 
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-rojo/10 hover:text-rojo transition-all font-nunito font-semibold"
          >
            <LogOut size={20} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Admin Content Area */}
      <main className="flex-1 ml-64 p-10">
        <Outlet />
      </main>
    </div>
  );
}
