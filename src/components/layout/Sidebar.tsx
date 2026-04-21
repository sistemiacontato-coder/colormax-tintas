import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid, MessageCircle, Kanban, BarChart2,
  Settings, ChevronLeft, ChevronRight, PaintBucket
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { to: '/', label: 'Painel', icon: LayoutGrid },
  { to: '/atendimentos', label: 'Atendimentos', icon: MessageCircle },
  { to: '/processos', label: 'Processos', icon: Kanban },
  { to: '/metricas', label: 'Métricas', icon: BarChart2 },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 240 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="flex-shrink-0 h-full flex flex-col overflow-hidden relative z-10"
      style={{
        background: 'var(--bg-card)',
        borderRight: '1px solid var(--border)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 flex-shrink-0" style={{ minHeight: 64 }}>
        <div
          className="flex items-center justify-center rounded-xl flex-shrink-0"
          style={{ width: 32, height: 32, background: 'var(--accent)' }}
        >
          <PaintBucket size={16} color="white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="flex items-center"
            >
              <span className="font-bold text-base whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>Oficina das Tintas</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 space-y-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon }) => {
          const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative"
              style={{
                background: isActive ? 'rgba(255,92,0,0.1)' : 'transparent',
                borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
                paddingLeft: isActive ? '9px' : '12px',
              }}
            >
              <Icon
                size={18}
                style={{ color: isActive ? 'var(--accent)' : 'var(--text-secondary)', flexShrink: 0 }}
              />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="text-sm font-medium whitespace-nowrap"
                    style={{ color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)' }}
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
              {collapsed && (
                <div
                  className="absolute left-14 rounded-lg px-2 py-1 text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50"
                  style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
                >
                  {label}
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Settings + User */}
      <div className="px-2 pb-4 space-y-1 flex-shrink-0">
        <NavLink
          to="/configuracoes"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200"
          style={{ borderLeft: '3px solid transparent' }}
        >
          {({ isActive }) => (
            <>
              <Settings
                size={18}
                style={{ color: isActive ? 'var(--accent)' : 'var(--text-secondary)', flexShrink: 0 }}
              />
              {!collapsed && (
                <span className="text-sm font-medium" style={{ color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                  Configurações
                </span>
              )}
            </>
          )}
        </NavLink>

        <div
          className="flex items-center gap-3 px-3 py-2 rounded-xl mt-2"
          style={{ background: 'rgba(255,92,0,0.06)', border: '1px solid rgba(255,92,0,0.15)' }}
        >
          <div
            className="flex items-center justify-center rounded-full text-white text-xs font-bold flex-shrink-0"
            style={{ width: 28, height: 28, background: 'var(--accent)' }}
          >
            SA
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="min-w-0"
              >
                <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>Saymon Azevedo</p>
                <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>Admin</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Toggle button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-16 rounded-full w-6 h-6 flex items-center justify-center z-20"
        style={{
          background: 'var(--accent)',
          border: '2px solid var(--bg-primary)',
          color: 'white',
        }}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </motion.aside>
  );
}
