import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { Processos } from './pages/Processos';
import { Atendimentos } from './pages/Atendimentos';
import { Metricas } from './pages/Metricas';
import { Configuracoes } from './pages/Configuracoes';

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/processos" element={<Processos />} />
            <Route path="/atendimentos" element={<Atendimentos />} />
            <Route path="/metricas" element={<Metricas />} />
            <Route path="/configuracoes" element={<Configuracoes />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
