import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  ScanLine,
  Users,
  Utensils,
  Menu,
  X,
  HeartPulse,
  ShieldAlert,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { apiService } from '../api/client.js';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/scanner', label: 'AI Record Scanner', icon: ScanLine },
  { to: '/children', label: 'Children', icon: Users },
  { to: '/nutrition', label: 'Nutrition Guidance', icon: Utensils },
];

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    let active = true;
    apiService
      .getHealth()
      .then((data) => {
        if (active) setHealth(data);
      })
      .catch(() => {
        if (active) setHealth({ status: 'offline', database: { connected: false }, ai: { configured: false } });
      });
    return () => {
      active = false;
    };
  }, []);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-stone-200/80">
      <div className="px-6 py-5 border-b border-stone-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center shadow-sm">
            <HeartPulse className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">
              Balvikas AI
            </h1>
            <p className="text-xs text-emerald-800 font-medium mt-1">
              Smart Growth Monitoring
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1.5">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-orange-50 text-orange-600 shadow-xs border border-orange-200/70'
                  : 'text-slate-600 hover:bg-stone-100/80 hover:text-slate-900'
              }`
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-stone-100 space-y-3">
        <div className="rounded-xl bg-[#FAF9F6] border border-stone-200/80 p-3 text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-medium">Database</span>
            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                health?.database?.connected ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              {health?.database?.connected ? (
                <>
                  <Wifi className="w-3.5 h-3.5" /> Connected
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5" /> Offline
                </>
              )}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-medium">Gemini AI</span>
            <span
              className={`font-semibold ${
                health?.ai?.configured ? 'text-emerald-700' : 'text-amber-600'
              }`}
            >
              {health?.ai?.configured ? 'Ready' : 'Key Required'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF9F6] text-slate-800">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-50">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:bg-stone-100"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Mobile Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-base">Balvikas AI</span>
              <span className="ml-2 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                Prototype
              </span>
            </div>
          </div>
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-slate-700 hover:bg-stone-100"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        {/* Prototype Banner on Desktop */}
        <div className="hidden lg:flex items-center justify-between px-8 py-2.5 bg-white border-b border-stone-200/70 text-xs text-slate-600">
          <span>
            <strong className="text-emerald-800">Anganwadi Growth &amp; Nutrition Portal</strong> —
            Smart Growth Monitoring for Every Child
          </span>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
