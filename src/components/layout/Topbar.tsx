import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Sun, Moon, Search, ChevronDown } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { AnimatePresence, motion } from 'framer-motion';

const pageTitles: Record<string, string> = {
  '/': 'Painel',
  '/atendimentos': 'Atendimentos',
  '/processos': 'Processos',
  '/metricas': 'Métricas',
  '/configuracoes': 'Configurações',
};

export function Topbar() {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const title = pageTitles[location.pathname] ?? 'Oficina das Tintas';

  return (
    <header
      className="flex items-center gap-4 px-6 flex-shrink-0 relative z-20"
      style={{ height: 56, background: 'var(--bg-card)', borderBottom: '1px solid var(--border)' }}
    >
      <h1 className="font-bold text-base" style={{ color: 'var(--text-primary)', minWidth: 120 }}>
        {title}
      </h1>

      <div className="flex-1 max-w-md relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-secondary)' }} />
        <input
          type="text"
          placeholder="Buscar clientes, processos..."
          className="input-field pl-9 text-xs"
          style={{ height: 34 }}
        />
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <button
          onClick={toggleTheme}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:scale-110"
          style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <div className="relative">
          <button
            onClick={() => setShowUserMenu(v => !v)}
            className="flex items-center gap-2 px-2 py-1 rounded-lg transition-all hover:opacity-80"
            style={{ background: 'var(--bg-secondary)' }}
          >
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: 'var(--accent)' }}>
              SA
            </div>
            <span className="text-xs font-medium hidden sm:block" style={{ color: 'var(--text-primary)' }}>Saymon</span>
            <ChevronDown size={12} style={{ color: 'var(--text-secondary)' }} />
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-10 w-48 rounded-xl shadow-lg z-50"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
              >
                {['Meu Perfil', 'Configurações', 'Sair'].map(item => (
                  <button
                    key={item}
                    className="w-full text-left px-4 py-2.5 text-sm hover:opacity-80 transition-opacity first:rounded-t-xl last:rounded-b-xl"
                    style={{ color: item === 'Sair' ? 'var(--danger)' : 'var(--text-primary)' }}
                    onClick={() => setShowUserMenu(false)}
                  >
                    {item}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {showUserMenu && (
        <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
      )}
    </header>
  );
}
