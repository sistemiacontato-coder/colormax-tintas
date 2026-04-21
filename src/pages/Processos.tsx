import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext, DragOverlay, pointerWithin, PointerSensor, useSensor, useSensors,
  useDroppable, type DragStartEvent, type DragEndEvent, type DragOverEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { toast } from 'sonner';
import { Search, Plus, X, ChevronRight, MessageCircle } from 'lucide-react';
import { kanbanCards as initialCards } from '../data/mockData';
import type { KanbanCard, KanbanStage, Priority } from '../types';

type Column = { id: KanbanStage; label: string; color: string };

const COLUMNS: Column[] = [
  { id: 'Interesse',             label: 'Interesse',          color: '#888888' },
  { id: 'Orçamento Enviado',     label: 'Orçamento Enviado',  color: '#FFB800' },
  { id: 'Analisando',            label: 'Analisando',         color: '#3B82F6' },
  { id: 'Aguardando Pagamento',  label: 'Ag. Pagamento',      color: '#FF5C00' },
  { id: 'Pagamento Confirmado',  label: 'Pag. Confirmado',    color: '#00D4AA' },
  { id: 'Em Separação',          label: 'Em Separação',       color: '#8B5CF6' },
  { id: 'Entregue / Retirado',   label: 'Entregue / Retirado',color: '#06B6D4' },
  { id: 'Pós-venda',             label: 'Pós-venda',          color: '#EC4899' },
];

const COLUMN_IDS = new Set<string>(COLUMNS.map(c => c.id));

const PRIORITY_COLORS: Record<Priority, string> = {
  Alta: '#FF4D6D', Média: '#FFB800', Baixa: '#00D4AA',
};

const CUSTOMER_COLORS = [
  '#FF5C00','#3B82F6','#8B5CF6','#00D4AA','#FFB800','#EC4899','#06B6D4','#10B981','#F97316','#6366F1',
];

function getInitials(name: string) {
  return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
}
function getColor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return CUSTOMER_COLORS[Math.abs(h) % CUSTOMER_COLORS.length];
}
function formatCurrency(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// ── Draggable card (inside a SortableContext) ──────────────────────────────
function KanbanCardItem({ card, onClick }: { card: KanbanCard; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: card.id });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={onClick}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0 : 1,
        cursor: 'grab',
      }}
    >
      <div
        className="rounded-xl p-3 select-none"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          transition: 'border-color 200ms, box-shadow 200ms',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,92,0,0.4)';
          (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 24px rgba(255,92,0,0.12)';
          (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--border)';
          (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
          (e.currentTarget as HTMLDivElement).style.transform = 'none';
        }}
      >
        <div className="flex items-center gap-2 mb-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
            style={{ background: getColor(card.customer) }}
          >
            {getInitials(card.customer)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
              {card.customer}
            </p>
          </div>
        </div>
        <p className="text-xs mb-2 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
          {card.products.map(p => p.name).join(', ')}
        </p>
        <p className="font-bold text-sm mb-2" style={{ color: 'var(--accent)' }}>
          {formatCurrency(card.total)}
        </p>
        <div className="flex items-center justify-between">
          <span
            className="badge text-xs"
            style={{
              background: `${PRIORITY_COLORS[card.priority]}20`,
              color: PRIORITY_COLORS[card.priority],
            }}
          >
            {card.priority}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {card.hoursAgo}h atrás
            </span>
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-white font-bold"
              style={{ background: getColor(card.agent), fontSize: 9 }}
            >
              {getInitials(card.agent)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Drag overlay (ghost while dragging) ────────────────────────────────────
function DragCard({ card }: { card: KanbanCard }) {
  return (
    <div
      className="rounded-xl p-3 shadow-2xl"
      style={{
        background: 'var(--bg-card)',
        border: '2px solid var(--accent)',
        transform: 'rotate(2deg) scale(1.03)',
        width: 240,
        opacity: 0.95,
      }}
    >
      <div className="flex items-center gap-2 mb-1">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
          style={{ background: getColor(card.customer) }}
        >
          {getInitials(card.customer)}
        </div>
        <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
          {card.customer}
        </p>
      </div>
      <p className="font-bold text-sm" style={{ color: 'var(--accent)' }}>
        {formatCurrency(card.total)}
      </p>
    </div>
  );
}

// ── Droppable column wrapper ───────────────────────────────────────────────
function DroppableColumn({
  col, cards, isOver, onCardClick,
}: {
  col: Column;
  cards: KanbanCard[];
  isOver: boolean;
  onCardClick: (card: KanbanCard) => void;
}) {
  const { setNodeRef } = useDroppable({ id: col.id });
  const total = cards.reduce((s, c) => s + c.total, 0);

  return (
    <div
      className="flex flex-col rounded-xl flex-shrink-0"
      style={{
        width: 240,
        background: isOver ? `${col.color}10` : 'var(--bg-secondary)',
        border: isOver ? `1px solid ${col.color}` : '1px solid var(--border)',
        transition: 'background 200ms, border-color 200ms',
        boxShadow: isOver ? `0 0 0 2px ${col.color}40` : 'none',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2 p-3 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: col.color }} />
        <span className="text-xs font-semibold flex-1 truncate" style={{ color: 'var(--text-primary)' }}>
          {col.label}
        </span>
        <span
          className="text-xs font-bold rounded-full px-2 py-0.5"
          style={{ background: `${col.color}25`, color: col.color }}
        >
          {cards.length}
        </span>
        <button
          className="w-5 h-5 rounded flex items-center justify-center hover:opacity-70"
          style={{ color: 'var(--text-secondary)' }}
          onClick={() => toast.info(`Novo card em ${col.label}`)}
        >
          <Plus size={12} />
        </button>
      </div>

      {/* Cards */}
      <div ref={setNodeRef} className="flex-1 overflow-y-auto p-2 space-y-2" style={{ minHeight: 80 }}>
        <SortableContext items={cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
          {cards.map(card => (
            <KanbanCardItem key={card.id} card={card} onClick={() => onCardClick(card)} />
          ))}
        </SortableContext>
      </div>

      {/* Total */}
      <div className="p-2 flex-shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
        <p className="text-xs font-semibold text-right" style={{ color: col.color }}>
          {formatCurrency(total)}
        </p>
      </div>
    </div>
  );
}

// ── Detail Drawer ──────────────────────────────────────────────────────────
function DetailDrawer({
  card, column, onClose,
}: { card: KanbanCard; column: Column; onClose: () => void }) {
  const [notes, setNotes] = useState(card.notes);

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="fixed right-0 top-0 h-full z-50 overflow-y-auto"
      style={{
        width: 420,
        background: 'var(--bg-card)',
        borderLeft: '1px solid var(--border)',
        boxShadow: '-8px 0 32px rgba(0,0,0,0.2)',
      }}
    >
      <div className="p-5 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
              style={{ background: getColor(card.customer) }}
            >
              {getInitials(card.customer)}
            </div>
            <div>
              <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{card.customer}</p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{card.phone}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:opacity-70"
            style={{ background: 'var(--bg-secondary)' }}
          >
            <X size={15} style={{ color: 'var(--text-secondary)' }} />
          </button>
        </div>

        {/* Stage badge */}
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: column.color }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{card.stage}</span>
          <span
            className="badge ml-auto"
            style={{
              background: `${PRIORITY_COLORS[card.priority]}20`,
              color: PRIORITY_COLORS[card.priority],
            }}
          >
            {card.priority}
          </span>
        </div>

        {/* Stage Timeline */}
        <div>
          <p className="text-xs font-semibold mb-3 uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
            Jornada
          </p>
          <div className="flex gap-0 overflow-x-auto pb-2">
            {COLUMNS.map((col, i) => {
              const colIdx = COLUMNS.findIndex(c => c.id === card.stage);
              const done = i <= colIdx;
              return (
                <div key={col.id} className="flex items-center">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-white flex-shrink-0"
                    style={{
                      background: done ? col.color : 'var(--bg-secondary)',
                      fontSize: 9, fontWeight: 700,
                      border: `1px solid ${done ? col.color : 'var(--border)'}`,
                    }}
                  >
                    {done && '✓'}
                  </div>
                  {i < COLUMNS.length - 1 && (
                    <div
                      className="w-4 h-0.5 flex-shrink-0"
                      style={{ background: i < colIdx ? col.color : 'var(--border)' }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Products */}
        <div>
          <p className="text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
            Produtos
          </p>
          <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
            <table className="w-full text-xs">
              <thead>
                <tr style={{ background: 'var(--bg-secondary)' }}>
                  {['Produto', 'Qtd', 'Subtotal'].map(h => (
                    <th key={h} className={`px-3 py-2 font-semibold ${h === 'Subtotal' ? 'text-right' : h === 'Qtd' ? 'text-center' : 'text-left'}`} style={{ color: 'var(--text-secondary)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {card.products.map((p, i) => (
                  <tr key={i} style={{ borderTop: '1px solid var(--border)' }}>
                    <td className="px-3 py-2" style={{ color: 'var(--text-primary)' }}>{p.name}</td>
                    <td className="px-3 py-2 text-center" style={{ color: 'var(--text-secondary)' }}>{p.qty}x</td>
                    <td className="px-3 py-2 text-right font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {formatCurrency(p.qty * p.unitPrice)}
                    </td>
                  </tr>
                ))}
                <tr style={{ borderTop: '2px solid var(--accent)', background: 'rgba(255,92,0,0.04)' }}>
                  <td colSpan={2} className="px-3 py-2 font-bold text-right" style={{ color: 'var(--text-primary)' }}>Total</td>
                  <td className="px-3 py-2 text-right font-bold" style={{ color: 'var(--accent)' }}>
                    {formatCurrency(card.total)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Notes */}
        <div>
          <p className="text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
            Observações
          </p>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            className="input-field resize-none"
            rows={3}
            placeholder="Adicionar observação..."
            onBlur={() => toast.success('Observação salva!')}
          />
        </div>

        {/* Conversation Preview */}
        <div>
          <p className="text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
            Última Conversa
          </p>
          <div className="space-y-2">
            <div className="p-2 rounded-lg text-xs" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{card.customer}: </span>
              Boa tarde, gostaria de finalizar o pedido.
            </div>
            <div className="p-2 rounded-lg text-xs" style={{ background: 'rgba(59,130,246,0.1)', color: 'var(--text-secondary)' }}>
              <span className="font-semibold" style={{ color: '#3B82F6' }}>Maxine IA: </span>
              Olá! Claro, posso ajudá-lo com isso.
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            className="btn-primary flex-1"
            onClick={() => { toast.success('Transferindo atendimento...'); onClose(); }}
          >
            <MessageCircle size={14} />
            Transferir
          </button>
          <button
            className="btn-ghost flex-1"
            style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}
            onClick={() => { toast.error('Marcado como perdido.'); onClose(); }}
          >
            Marcar como Perdido
          </button>
        </div>

        <p className="text-xs text-center" style={{ color: 'var(--text-secondary)' }}>
          Responsável: <strong style={{ color: 'var(--text-primary)' }}>{card.agent}</strong> · {card.email}
        </p>
      </div>
    </motion.div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────
export function Processos() {
  const [cards, setCards] = useState<KanbanCard[]>(initialCards);
  const [activeCard, setActiveCard] = useState<KanbanCard | null>(null);
  const [overColumnId, setOverColumnId] = useState<string | null>(null);
  const [selectedCard, setSelectedCard] = useState<KanbanCard | null>(null);
  const [search, setSearch] = useState('');
  const [filterAgent, setFilterAgent] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const filteredCards = useMemo(() => cards.filter(c => {
    if (search && !c.customer.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterAgent && c.agent !== filterAgent) return false;
    if (filterPriority && c.priority !== filterPriority) return false;
    return true;
  }), [cards, search, filterAgent, filterPriority]);

  function handleDragStart(e: DragStartEvent) {
    const card = cards.find(c => c.id === e.active.id);
    if (card) setActiveCard(card);
  }

  function handleDragOver(e: DragOverEvent) {
    const { over } = e;
    if (!over) { setOverColumnId(null); return; }
    const overId = String(over.id);
    if (COLUMN_IDS.has(overId)) {
      setOverColumnId(overId);
    } else {
      // over a card — find which column it belongs to
      const targetCard = cards.find(c => c.id === overId);
      setOverColumnId(targetCard ? targetCard.stage : null);
    }
  }

  function handleDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    setActiveCard(null);
    setOverColumnId(null);
    if (!over) return;

    const cardId = String(active.id);
    const overId = String(over.id);

    // Determine target column
    let targetStage: KanbanStage | null = null;
    if (COLUMN_IDS.has(overId)) {
      targetStage = overId as KanbanStage;
    } else {
      const targetCard = cards.find(c => c.id === overId);
      if (targetCard) targetStage = targetCard.stage;
    }

    if (!targetStage) return;
    const dragged = cards.find(c => c.id === cardId);
    if (!dragged || dragged.stage === targetStage) return;

    setCards(prev => prev.map(c => c.id === cardId ? { ...c, stage: targetStage! } : c));
    toast.success(`${dragged.customer} → ${targetStage}`);
  }

  const selectedColumn = selectedCard
    ? COLUMNS.find(c => c.id === selectedCard.stage)!
    : COLUMNS[0];

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Filters */}
      <div
        className="flex items-center gap-3 px-4 py-3 flex-shrink-0 flex-wrap"
        style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-card)' }}
      >
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-secondary)' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar cliente..."
            className="input-field pl-8 text-xs"
            style={{ width: 180, height: 32 }}
          />
        </div>

        <select
          value={filterAgent}
          onChange={e => setFilterAgent(e.target.value)}
          className="input-field text-xs"
          style={{ width: 140, height: 32 }}
        >
          <option value="">Responsável</option>
          {['Saymon Azevedo', 'Thawan Silva', 'Amanda Costa'].map(a => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>

        <select
          value={filterPriority}
          onChange={e => setFilterPriority(e.target.value)}
          className="input-field text-xs"
          style={{ width: 120, height: 32 }}
        >
          <option value="">Prioridade</option>
          {['Alta', 'Média', 'Baixa'].map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <div className="ml-auto flex rounded-lg overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          {(['kanban', 'list'] as const).map(mode => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className="px-3 py-1.5 text-xs font-semibold capitalize transition-all"
              style={{
                background: viewMode === mode ? 'var(--accent)' : 'var(--bg-secondary)',
                color: viewMode === mode ? 'white' : 'var(--text-secondary)',
              }}
            >
              {mode === 'kanban' ? 'Kanban' : 'Lista'}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'kanban' ? (
        <DndContext
          sensors={sensors}
          collisionDetection={pointerWithin}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex-1 overflow-x-auto overflow-y-hidden">
            <div className="flex gap-4 p-4 h-full" style={{ minWidth: 'max-content' }}>
              {COLUMNS.map(col => (
                <DroppableColumn
                  key={col.id}
                  col={col}
                  cards={filteredCards.filter(c => c.stage === col.id)}
                  isOver={overColumnId === col.id}
                  onCardClick={setSelectedCard}
                />
              ))}
            </div>
          </div>

          <DragOverlay dropAnimation={null}>
            {activeCard && <DragCard card={activeCard} />}
          </DragOverlay>
        </DndContext>
      ) : (
        <div className="flex-1 overflow-y-auto p-4">
          <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)' }}>
                  {['Cliente', 'Produtos', 'Valor', 'Etapa', 'Prioridade', 'Responsável', 'Ação'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredCards.map((card, i) => {
                  const col = COLUMNS.find(c => c.id === card.stage)!;
                  return (
                    <tr
                      key={card.id}
                      style={{
                        background: i % 2 === 0 ? 'var(--bg-card)' : 'rgba(255,255,255,0.02)',
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                            style={{ background: getColor(card.customer) }}
                          >
                            {getInitials(card.customer)}
                          </div>
                          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{card.customer}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs max-w-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                        {card.products.map(p => p.name).join(', ')}
                      </td>
                      <td className="px-4 py-3 font-bold" style={{ color: 'var(--accent)' }}>
                        {formatCurrency(card.total)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="badge text-xs" style={{ background: `${col.color}20`, color: col.color }}>
                          {card.stage}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="badge text-xs" style={{ background: `${PRIORITY_COLORS[card.priority]}20`, color: PRIORITY_COLORS[card.priority] }}>
                          {card.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {card.agent}
                      </td>
                      <td className="px-4 py-3">
                        <button className="btn-ghost text-xs py-1 px-2" onClick={() => setSelectedCard(card)}>
                          Ver <ChevronRight size={11} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Drawer */}
      <AnimatePresence>
        {selectedCard && (
          <>
            <div
              className="fixed inset-0 z-40"
              style={{ background: 'rgba(0,0,0,0.4)' }}
              onClick={() => setSelectedCard(null)}
            />
            <DetailDrawer
              card={selectedCard}
              column={selectedColumn}
              onClose={() => setSelectedCard(null)}
            />
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
