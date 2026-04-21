import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  MessageCircle, Kanban, BarChart2, TrendingUp,
  CheckCircle, DollarSign, Clock, CalendarDays,
} from 'lucide-react';

// ── Period config ────────────────────────────────────────────────────────────
const PERIODS = ['7 dias', '15 dias', '30 dias', 'Personalizado'] as const;
type Period = typeof PERIODS[number];

type PeriodData = {
  kpis: { atendimentos: string; abertos: string; fechados: string; receita: string };
  kpiDeltas: { atendimentos: string; abertos: string; fechados: string; receita: string };
  totals: { receita: string; pedidos: number; ticket: string; crescimento: string };
  chart: { label: string; receita: number; pedidos: number }[];
};

const periodConfig: Record<Exclude<Period, 'Personalizado'>, PeriodData> = {
  '7 dias': {
    kpis:      { atendimentos: '24', abertos: '8',  fechados: '6',  receita: 'R$ 4.280'  },
    kpiDeltas: { atendimentos: '+5 vs ontem', abertos: '3 aguardando', fechados: '+2 vs ontem', receita: '+12% vs ontem' },
    totals:    { receita: 'R$ 16.820', pedidos: 28,  ticket: 'R$ 601', crescimento: '+8,4%'  },
    chart: [
      { label: 'Seg', receita: 1840, pedidos: 3 },
      { label: 'Ter', receita: 2310, pedidos: 4 },
      { label: 'Qua', receita: 980,  pedidos: 2 },
      { label: 'Qui', receita: 3450, pedidos: 6 },
      { label: 'Sex', receita: 4280, pedidos: 7 },
      { label: 'Sáb', receita: 2760, pedidos: 4 },
      { label: 'Dom', receita: 1200, pedidos: 2 },
    ],
  },
  '15 dias': {
    kpis:      { atendimentos: '156', abertos: '22', fechados: '48', receita: 'R$ 28.100' },
    kpiDeltas: { atendimentos: '+18 esta semana', abertos: '8 aguardando', fechados: '+9 esta semana', receita: '+9% vs período ant.' },
    totals:    { receita: 'R$ 41.300', pedidos: 65,  ticket: 'R$ 635', crescimento: '+11,2%' },
    chart: [
      { label: '03/04', receita: 2100, pedidos: 3 },
      { label: '04/04', receita: 1840, pedidos: 3 },
      { label: '05/04', receita: 3200, pedidos: 5 },
      { label: '06/04', receita: 980,  pedidos: 2 },
      { label: '07/04', receita: 4100, pedidos: 7 },
      { label: '08/04', receita: 3700, pedidos: 6 },
      { label: '09/04', receita: 2600, pedidos: 4 },
      { label: '10/04', receita: 1500, pedidos: 2 },
      { label: '11/04', receita: 3900, pedidos: 6 },
      { label: '12/04', receita: 4500, pedidos: 8 },
      { label: '13/04', receita: 2800, pedidos: 4 },
      { label: '14/04', receita: 1200, pedidos: 2 },
      { label: '15/04', receita: 3100, pedidos: 5 },
      { label: '16/04', receita: 3800, pedidos: 6 },
      { label: '17/04', receita: 4280, pedidos: 7 },
    ],
  },
  '30 dias': {
    kpis:      { atendimentos: '312', abertos: '41', fechados: '98', receita: 'R$ 78.580' },
    kpiDeltas: { atendimentos: '+34 vs mês ant.', abertos: '12 aguardando', fechados: '+21 vs mês ant.', receita: '+14,7% vs mês ant.' },
    totals:    { receita: 'R$ 78.580', pedidos: 121, ticket: 'R$ 649', crescimento: '+14,7%' },
    chart: [
      { label: '18/03', receita: 1900, pedidos: 3 },
      { label: '20/03', receita: 2400, pedidos: 4 },
      { label: '22/03', receita: 3100, pedidos: 5 },
      { label: '24/03', receita: 1700, pedidos: 3 },
      { label: '26/03', receita: 4200, pedidos: 7 },
      { label: '28/03', receita: 2900, pedidos: 5 },
      { label: '30/03', receita: 3500, pedidos: 6 },
      { label: '01/04', receita: 2100, pedidos: 3 },
      { label: '03/04', receita: 4800, pedidos: 8 },
      { label: '05/04', receita: 3200, pedidos: 5 },
      { label: '07/04', receita: 4100, pedidos: 7 },
      { label: '09/04', receita: 2600, pedidos: 4 },
      { label: '11/04', receita: 3900, pedidos: 6 },
      { label: '13/04', receita: 2800, pedidos: 4 },
      { label: '15/04', receita: 3100, pedidos: 5 },
      { label: '17/04', receita: 4280, pedidos: 7 },
    ],
  },
};

const customDefault: PeriodData = {
  kpis:      { atendimentos: '68', abertos: '11', fechados: '22', receita: 'R$ 26.780' },
  kpiDeltas: { atendimentos: 'período selecionado', abertos: 'em andamento', fechados: 'concluídos', receita: '+9,1% estimado' },
  totals:    { receita: 'R$ 26.780', pedidos: 43, ticket: 'R$ 623', crescimento: '+9,1%' },
  chart: [
    { label: '10/04', receita: 3200, pedidos: 5 },
    { label: '11/04', receita: 3900, pedidos: 6 },
    { label: '12/04', receita: 4500, pedidos: 8 },
    { label: '13/04', receita: 2800, pedidos: 4 },
    { label: '14/04', receita: 1200, pedidos: 2 },
    { label: '15/04', receita: 3100, pedidos: 5 },
    { label: '16/04', receita: 3800, pedidos: 6 },
    { label: '17/04', receita: 4280, pedidos: 7 },
  ],
};

const quickActions = [
  { label: 'Atendimentos', to: '/atendimentos', icon: MessageCircle, color: '#3B82F6' },
  { label: 'Processos',    to: '/processos',    icon: Kanban,        color: '#FF5C00' },
  { label: 'Métricas',     to: '/metricas',     icon: BarChart2,     color: '#00D4AA' },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl px-3 py-2 text-xs shadow-lg" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
      <p className="font-semibold mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: <strong>{p.name === 'receita' ? `R$ ${p.value.toLocaleString('pt-BR')}` : p.value}</strong>
        </p>
      ))}
    </div>
  );
};

export function Dashboard() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState<Period>('30 dias');
  const [dateFrom, setDateFrom] = useState('2026-04-10');
  const [dateTo, setDateTo] = useState('2026-04-17');

  const cfg: PeriodData =
    period === 'Personalizado' ? customDefault : periodConfig[period];

  const kpiCards = [
    { label: 'Atendimentos', value: cfg.kpis.atendimentos, icon: MessageCircle, color: '#3B82F6', delta: cfg.kpiDeltas.atendimentos },
    { label: 'Em Aberto',    value: cfg.kpis.abertos,      icon: Clock,          color: '#FFB800', delta: cfg.kpiDeltas.abertos      },
    { label: 'Fechados',     value: cfg.kpis.fechados,     icon: CheckCircle,    color: '#00D4AA', delta: cfg.kpiDeltas.fechados     },
    { label: 'Receita',      value: cfg.kpis.receita,      icon: DollarSign,     color: '#FF5C00', delta: cfg.kpiDeltas.receita      },
  ];

  const periodLabel =
    period === 'Personalizado'
      ? `${dateFrom.split('-').reverse().join('/')} – ${dateTo.split('-').reverse().join('/')}`
      : period;

  return (
    <div className="page-container">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-5xl mx-auto space-y-6"
      >
        {/* ── Header row ── */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Olá, Saymon 👋
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Bem-vindo de volta à Oficina das Tintas — Sua cor, nossa missão
            </p>
          </div>

          {/* ── Period filter (top-right) ── */}
          <div className="flex flex-col items-end gap-2">
            <div
              className="flex gap-1 p-1 rounded-xl"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
              {PERIODS.map(p => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold transition-all"
                  style={{
                    background: period === p ? 'var(--accent)' : 'transparent',
                    color: period === p ? 'white' : 'var(--text-secondary)',
                  }}
                >
                  {p === 'Personalizado' && <CalendarDays size={12} />}
                  {p}
                </button>
              ))}
            </div>

            {/* Date range inputs — only when Personalizado */}
            <AnimatePresence>
              {period === 'Personalizado' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-2 overflow-hidden"
                >
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={e => setDateFrom(e.target.value)}
                    className="input-field text-xs"
                    style={{ height: 32, width: 136 }}
                  />
                  <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>até</span>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={e => setDateTo(e.target.value)}
                    className="input-field text-xs"
                    style={{ height: 32, width: 136 }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── KPIs ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((kpi, i) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="card"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                    {kpi.label}
                    <span className="ml-1.5 font-normal opacity-60">({periodLabel})</span>
                  </p>
                  <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{kpi.value}</p>
                  <p className="text-xs mt-1 font-medium" style={{ color: kpi.color }}>{kpi.delta}</p>
                </div>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${kpi.color}20` }}>
                  <kpi.icon size={18} style={{ color: kpi.color }} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Charts + Quick Access ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Chart card */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="card lg:col-span-2 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                Métricas de Vendas
              </h3>
              <span className="badge text-xs" style={{ background: 'rgba(255,92,0,0.12)', color: 'var(--accent)' }}>
                {periodLabel}
              </span>
            </div>

            {/* Summary pills */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Receita Total', value: cfg.totals.receita,          color: '#FF5C00' },
                { label: 'Pedidos',       value: String(cfg.totals.pedidos),  color: '#3B82F6' },
                { label: 'Ticket Médio',  value: cfg.totals.ticket,           color: '#00D4AA' },
              ].map(s => (
                <div key={s.label} className="p-3 rounded-xl text-center" style={{ background: 'var(--bg-secondary)' }}>
                  <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>{s.label}</p>
                  <p className="font-bold text-base" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-xs mt-0.5 font-medium" style={{ color: '#00D4AA' }}>{cfg.totals.crescimento}</p>
                </div>
              ))}
            </div>

            {/* Area — Receita */}
            <div>
              <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Receita (R$)</p>
              <ResponsiveContainer width="100%" height={140}>
                <AreaChart data={cfg.chart}>
                  <defs>
                    <linearGradient id="receitaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#FF5C00" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#FF5C00" stopOpacity={0}   />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="label" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} axisLine={false} tickLine={false} width={50}
                    tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="receita" stroke="#FF5C00" strokeWidth={2} fill="url(#receitaGrad)" name="receita" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Bar — Pedidos */}
            <div>
              <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Pedidos</p>
              <ResponsiveContainer width="100%" height={100}>
                <BarChart data={cfg.chart} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} axisLine={false} tickLine={false} width={24} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="pedidos" fill="#3B82F6" radius={[4, 4, 0, 0]} name="pedidos" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Quick Access */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
            className="card flex flex-col gap-4"
          >
            <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Acesso Rápido</h3>
            <div className="flex flex-col gap-3">
              {quickActions.map(action => (
                <button
                  key={action.label}
                  onClick={() => navigate(action.to)}
                  className="flex items-center gap-3 p-3 rounded-xl transition-all hover:scale-[1.02] active:scale-95"
                  style={{ background: `${action.color}12`, border: `1px solid ${action.color}30` }}
                >
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${action.color}22` }}>
                    <action.icon size={16} style={{ color: action.color }} />
                  </div>
                  <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{action.label}</span>
                </button>
              ))}
            </div>

            <div className="mt-auto p-3 rounded-xl" style={{ background: 'var(--bg-secondary)' }}>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp size={14} style={{ color: '#00D4AA' }} />
                <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>Conversão no período</span>
              </div>
              <div className="text-2xl font-bold" style={{ color: '#00D4AA' }}>{cfg.totals.crescimento}</div>
              <div className="mt-2 rounded-full overflow-hidden h-1.5" style={{ background: 'var(--border)' }}>
                <motion.div
                  key={period}
                  initial={{ width: 0 }}
                  animate={{ width: period === '7 dias' ? '38%' : period === '15 dias' ? '45%' : period === '30 dias' ? '52%' : '41%' }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ background: '#00D4AA' }}
                />
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                {cfg.totals.pedidos} pedidos · {periodLabel}
              </p>
            </div>
          </motion.div>
        </div>

        {/* ── Store footer ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="card flex items-center gap-4"
          style={{ borderColor: 'rgba(255,92,0,0.2)', background: 'rgba(255,92,0,0.04)' }}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: 'rgba(255,92,0,0.15)' }}>
            🎨
          </div>
          <div>
            <p className="font-bold" style={{ color: 'var(--text-primary)' }}>Oficina das Tintas</p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Sua cor, nossa missão — Sistema de Gestão v1.0</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ background: '#00D4AA' }} />
            <span className="text-xs font-medium" style={{ color: '#00D4AA' }}>Sistema Online</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
