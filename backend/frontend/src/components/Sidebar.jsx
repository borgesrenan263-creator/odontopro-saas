import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Users,
  DollarSign,
  ClipboardList,
  UserCog,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';
import { useAuth } from '../contexts/AuthContext';

const navItemsBase = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/agenda', label: 'Agenda', icon: Calendar },
  { to: '/pacientes', label: 'Pacientes', icon: Users },
  { to: '/prontuarios', label: 'Prontuários', icon: ClipboardList },
  { to: '/financeiro', label: 'Financeiro', icon: DollarSign },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const navItems = [...navItemsBase];
  if (user?.role === 'admin') {
    navItems.push({ to: '/usuarios', label: 'Usuários', icon: UserCog });
  }

  const handleLogout = () => {
    signOut();
    navigate('/login');
  };

  return (
    <aside
      className={clsx(
        'relative h-screen bg-white/70 backdrop-blur-xl border-r border-slate-200/60 shadow-xl transition-all duration-300 ease-in-out',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200/60">
        {!collapsed && (
          <span className="text-xl font-bold bg-gradient-to-r from-teal-600 to-amber-500 bg-clip-text text-transparent">
            OdontoPro
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <nav className="flex flex-col gap-1 p-3">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-teal-50 text-teal-700 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                collapsed && 'justify-center'
              )
            }
          >
            <item.icon size={20} />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="absolute bottom-4 left-0 right-0 px-3 space-y-2">
        <div className="px-3 py-2 text-xs text-slate-400 truncate">
          {!collapsed && user?.email}
        </div>
        <button
          onClick={handleLogout}
          className={clsx(
            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all w-full text-rose-600 hover:bg-rose-50',
            collapsed && 'justify-center'
          )}
        >
          <LogOut size={20} />
          {!collapsed && <span>Sair</span>}
        </button>
      </div>
    </aside>
  );
}
