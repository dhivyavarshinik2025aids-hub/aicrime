import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Database, 
  TrendingUp, 
  Map, 
  ShieldAlert, 
  FileSpreadsheet, 
  Settings, 
  LogOut,
  ShieldAlert as PoliceIcon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const rawNavItems = [
    { name: user?.role === 'User' ? 'Civilian Portal' : 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['Admin', 'Officer', 'User'] },
    { name: user?.role === 'User' ? 'Report Crime / Support' : 'FIR Management', path: '/fir', icon: FileText, roles: ['Admin', 'Officer', 'User'] },
    { name: 'Criminal Database', path: '/criminals', icon: Database, roles: ['Admin', 'Officer'] },
    { name: 'Crime Analytics', path: '/analytics', icon: TrendingUp, roles: ['Admin', 'Officer'] },
    { name: 'Crime Heatmap', path: '/heatmap', icon: Map, roles: ['Admin', 'Officer'] },
    { name: 'AI Prediction', path: '/prediction', icon: ShieldAlert, roles: ['Admin', 'Officer'] },
    { name: 'Reports', path: '/reports', icon: FileSpreadsheet, roles: ['Admin', 'Officer'] },
    { name: 'Settings', path: '/settings', icon: Settings, roles: ['Admin', 'Officer'] },
  ];

  const navItems = rawNavItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 glass-panel border-r border-police-cardBorder flex flex-col justify-between z-30">
      <div>
        {/* Logo and Department Brand */}
        <div className="p-6 border-b border-police-cardBorder flex items-center gap-3">
          <PoliceIcon className="w-8 h-8 text-police-cyan filter drop-shadow-[0_0_5px_#00E5FF]" />
          <div>
            <h1 className="font-extrabold text-lg text-white tracking-wider">CRIMEVISION AI</h1>
            <span className="text-xs text-police-cyan font-bold tracking-widest uppercase">KSP Analytics</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 flex flex-col gap-1.5 overflow-y-auto max-h-[calc(100vh-200px)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-semibold tracking-wide transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-r from-police-blue to-police-hover text-white border border-police-cyan border-opacity-40 shadow-[0_0_15px_rgba(41,121,255,0.25)]'
                      : 'text-slate-400 hover:bg-police-cardBorder hover:text-white border border-transparent'
                  }`
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Info and Logout */}
      <div className="p-4 border-t border-police-cardBorder bg-slate-950 bg-opacity-40">
        {user && (
          <div className="flex flex-col mb-4 px-2">
            <span className="text-white font-bold text-sm tracking-wide truncate">{user.name}</span>
            <span className="text-xs text-police-cyan font-semibold tracking-wider uppercase mt-0.5">{user.role}</span>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-bold text-red-400 hover:text-white hover:bg-red-950 hover:bg-opacity-50 border border-transparent hover:border-red-900 transition-all duration-300"
        >
          <LogOut className="w-4.5 h-4.5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
