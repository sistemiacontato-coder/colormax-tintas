import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { MessageCircle, TrendingUp, Tag, DollarSign } from 'lucide-react';
import { metricsData } from '../data/mockData';

const DATE_FILTERS = ['Hoje', '7 dias', '30 dias', 'Personalizado'];

function formatCurrency(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const FUNNEL_COLORS = ['#FF5C00', '#FF7A22', '#FF9744', '#FFB466', '#FFD088', '#FFE8B0', '#00D4AA'];
const STAGE_COLORS = ['#00D4AA', '#22D4A0', '#44D496', '#66D48C', '#88D482', '#FF8800', '#FF4400'];

function KpiCard({
  label, value, subtitle, delta, color, icon: Icon, progress, progressGoal,
}: {
  label: string; value: string; subtitle?: string; delta?: string; color: string;
  icon: React.ElementType; progress?: number; progressGoal?: string;
}) {
  return (
    <div className="card">
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</p>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${color}20` }}>
          <Icon size={16} style={{ color }} />
        </div>
      </div>
      <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{value}</p>
      {delta && <p className="text-xs mt-1 font-medium" style={{ color }}>{delta}</p>}
      {subtitle && <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{subtitle}</p>}
      {progress !== undefined && (
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span style={{ color: 'var(--text-secondary)' }}>Meta: {progressGoal}</span>
            <span style={{ color }} className="font-semibold">{progress}%</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, delay: 0.3 }}
              className="h-full rounded-full"
              style={{ background: color }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl px-3 py-2 text-xs" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
        <p className="font-semibold mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }}>
            {p.name}: <strong>{p.value}</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function Metricas() {
  const [dateFilter, setDateFilter] = useState('30 dias');

  return (
    <div className="page-container">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6 max-w-7xl mx-auto"
      >
        {/* Header with date filter */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Métricas & Análises</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Visão geral do desempenho comercial</p>
          </div>
          <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            {DATE_FILTERS.map(f => (
              <button
                key={f}
                onClick={() => setDateFilter(f)}
                className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                style={{
                  background: dateFilter === f ? 'var(--accent)' : 'transparent',
                  color: dateFilter === f ? 'white' : 'var(--text-secondary)',
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Row 1: KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard label="Atendimentos Hoje" value="24" delta="+8 vs ontem" color="#3B82F6" icon={MessageCircle} />
          <KpiCard label="Taxa de Conversão" value="34,2%" delta="+2,1% esta semana" color="#00D4AA" icon={TrendingUp} />
          <KpiCard label="Ticket Médio" value="R$ 612,00" subtitle="últimos 30 dias" color="#FF5C00" icon={Tag} />
          <KpiCard
            label="Receita do Mês"
            value="R$ 28.450"
            color="#FF5C00"
            icon={DollarSign}
            progress={81}
            progressGoal="R$ 35.000"
          />
        </div>

        {/* Row 2: Funnel + Area Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card">
            <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Funil de Conversão</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={metricsData.funnel} layout="vertical" barSize={20}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="stage"
                  tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                  width={90}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} name="Clientes">
                  {metricsData.funnel.map((_, i) => (
                    <Cell key={i} fill={FUNNEL_COLORS[i] || '#FF5C00'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Atendimentos por Dia (14 dias)</h3>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={metricsData.dailyContacts}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorConverted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF5C00" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#FF5C00" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(v) => <span style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{v}</span>}
                />
                <Area type="monotone" dataKey="total" stroke="#3B82F6" strokeWidth={2} fill="url(#colorTotal)" name="Total de contatos" />
                <Area type="monotone" dataKey="converted" stroke="#FF5C00" strokeWidth={2} fill="url(#colorConverted)" name="Convertidos" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Row 3: Products + Stage Time + Donut */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="card">
            <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Produtos Mais Cotados</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={metricsData.topProducts} layout="vertical" barSize={16}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: 'var(--text-secondary)', fontSize: 10 }}
                  width={95}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#FF5C00" radius={[0, 6, 6, 0]} name="Cotações" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Tempo Médio por Etapa (horas)</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={metricsData.stageTime} layout="vertical" barSize={16}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="stage"
                  tick={{ fill: 'var(--text-secondary)', fontSize: 10 }}
                  width={85}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="hours" radius={[0, 6, 6, 0]} name="Horas">
                  {metricsData.stageTime.map((entry, i) => (
                    <Cell key={i} fill={STAGE_COLORS[i] || '#FF5C00'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card flex flex-col items-center">
            <h3 className="font-semibold text-sm mb-4 self-start" style={{ color: 'var(--text-primary)' }}>Canal de Origem</h3>
            <div className="relative flex-1 flex items-center justify-center" style={{ width: '100%', minHeight: 180 }}>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'WhatsApp', value: 87 },
                      { name: 'Manual', value: 13 },
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    <Cell fill="#25D366" />
                    <Cell fill="var(--text-secondary)" fillOpacity={0.4} />
                  </Pie>
                  <Tooltip formatter={(v) => `${v}%`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <p className="text-xl font-bold" style={{ color: '#25D366' }}>87%</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>WhatsApp</p>
              </div>
            </div>
            <div className="flex gap-4 mt-2">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full" style={{ background: '#25D366' }} />
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>WhatsApp 87%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full" style={{ background: 'var(--text-secondary)', opacity: 0.5 }} />
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Manual 13%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 4: Table */}
        <div className="card overflow-hidden p-0">
          <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
            <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Interações Recentes</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
                  {['Cliente', 'Produto Principal', 'Valor', 'Etapa', 'Responsável', 'Data', 'Ação'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {metricsData.recentInteractions.map((row, i) => (
                  <tr
                    key={i}
                    style={{
                      background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)',
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    <td className="px-4 py-3 font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{row.customer}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{row.product}</td>
                    <td className="px-4 py-3 font-bold text-sm" style={{ color: 'var(--accent)' }}>{formatCurrency(row.value)}</td>
                    <td className="px-4 py-3">
                      <span className="badge text-xs" style={{ background: 'rgba(255,92,0,0.12)', color: 'var(--accent)' }}>{row.stage}</span>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{row.agent}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{row.date}</td>
                    <td className="px-4 py-3">
                      <button className="btn-ghost text-xs py-1 px-2.5">Ver</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
