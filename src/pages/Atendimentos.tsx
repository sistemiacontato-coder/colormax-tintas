import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Smile, Paperclip, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';
import { conversations as initialConvs } from '../data/mockData';
import type { Conversation, ChatMessage } from '../types';

function getInitials(name: string) {
  return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
}

const COLORS = ['#FF5C00','#3B82F6','#8B5CF6','#00D4AA','#FFB800','#EC4899','#06B6D4','#10B981'];
function getColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

const STATUS_COLORS: Record<string, string> = {
  'IA Ativa': '#3B82F6', 'Transferido': '#FF5C00', 'Encerrado': '#888', 'Aberta': '#00D4AA',
};

const FILTER_TABS = ['Todas', 'Abertas', 'IA Ativa', 'Transferidas', 'Encerradas'];

// ── Bank styles ─────────────────────────────────────────────────────────────
const BANK_STYLES: Record<string, { bg: string; accent: string; logo: string }> = {
  'Itaú':         { bg: '#FFF3E0', accent: '#EC7000', logo: '🟠' },
  'Bradesco':     { bg: '#FFF0F0', accent: '#CC092F', logo: '🔴' },
  'Nubank':       { bg: '#F5F0FF', accent: '#8A05BE', logo: '🟣' },
  'C6 Bank':      { bg: '#F5F5F0', accent: '#2B2B2B', logo: '⚫' },
  'Santander':    { bg: '#FFF0F0', accent: '#EC0000', logo: '🔴' },
  'Mercado Pago': { bg: '#E8F8FF', accent: '#00B1EA', logo: '🔵' },
};

function PixReceipt({ bank, amount, timestamp }: { bank: string; amount: string; timestamp: string }) {
  const style = BANK_STYLES[bank] ?? { bg: '#F5F5F5', accent: '#333', logo: '🏦' };
  return (
    <div
      className="rounded-xl overflow-hidden shadow-md"
      style={{ width: 220, border: `1px solid ${style.accent}30` }}
    >
      {/* Bank header */}
      <div className="px-4 py-2.5 flex items-center gap-2" style={{ background: style.accent }}>
        <span className="text-base">{style.logo}</span>
        <span className="text-white text-xs font-bold">{bank}</span>
      </div>
      {/* Receipt body */}
      <div className="px-4 py-3 space-y-2" style={{ background: style.bg }}>
        <div className="flex items-center gap-1.5">
          <span className="text-sm">✅</span>
          <span className="text-xs font-bold" style={{ color: '#1a7a1a' }}>Transferência aprovada</span>
        </div>
        <div className="text-xs" style={{ color: '#555' }}>
          <div className="flex justify-between py-0.5">
            <span>Tipo</span><span className="font-medium">PIX</span>
          </div>
          <div className="flex justify-between py-0.5">
            <span>Para</span><span className="font-medium">Oficina das Tintas</span>
          </div>
          <div className="flex justify-between py-0.5">
            <span>Chave</span><span className="font-medium" style={{ fontSize: 10 }}>oficina@tintas.com.br</span>
          </div>
          <div className="flex justify-between py-0.5 mt-1 pt-1 border-t" style={{ borderColor: `${style.accent}30` }}>
            <span className="font-semibold" style={{ color: '#333' }}>Valor</span>
            <span className="font-bold text-sm" style={{ color: style.accent }}>{amount}</span>
          </div>
          <div className="flex justify-between py-0.5">
            <span>Data/Hora</span><span className="font-medium">{timestamp}</span>
          </div>
        </div>
        <div
          className="text-center text-xs py-1 rounded-lg font-medium mt-1"
          style={{ background: `${style.accent}15`, color: style.accent }}
        >
          Comprovante PIX
        </div>
      </div>
    </div>
  );
}

const FILTER_TABS_MAP: Record<string, string> = {
  'IA Ativa': 'IA Ativa', 'Abertas': 'Aberta', 'Transferidas': 'Transferido', 'Encerradas': 'Encerrado',
};

export function Atendimentos() {
  const [convs, setConvs] = useState<Conversation[]>(initialConvs);
  const [activeId, setActiveId] = useState<string>('c1');
  const [filterTab, setFilterTab] = useState('Todas');
  const [searchTerm, setSearchTerm] = useState('');
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeConv = convs.find(c => c.id === activeId)!;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages, isTyping]);

  const filteredConvs = convs.filter(c => {
    const statusFilter = FILTER_TABS_MAP[filterTab];
    if (statusFilter && c.status !== statusFilter) return false;
    if (searchTerm && !c.customer.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  function sendMessage() {
    if (!input.trim()) return;
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      type: 'agent',
      content: input,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      agentName: 'Saymon',
    };
    setConvs(prev => prev.map(c =>
      c.id === activeId ? { ...c, messages: [...c.messages, userMsg], lastMessage: input } : c
    ));
    setInput('');
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: 'Entendido! Vou verificar as informações e retorno em instantes. 😊',
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        agentName: 'Maxine',
      };
      setConvs(prev => prev.map(c =>
        c.id === activeId ? { ...c, messages: [...c.messages, aiMsg] } : c
      ));
    }, 1500);
  }

  function assumirAtendimento() {
    setConvs(prev => prev.map(c => c.id === activeId ? { ...c, status: 'Aberta' } : c));
    toast.success('Você assumiu o atendimento!');
  }

  return (
    <div className="h-full flex overflow-hidden">
      {/* ── Left: Conversation List ─────────────────────────────────── */}
      <div
        className="w-72 flex-shrink-0 flex flex-col overflow-hidden"
        style={{ borderRight: '1px solid var(--border)', background: 'var(--bg-card)' }}
      >
        <div className="p-3 flex-shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
          <input
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar conversas..."
            className="input-field text-xs"
            style={{ height: 32 }}
          />
        </div>
        <div className="flex gap-1 px-3 py-2 overflow-x-auto flex-shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
          {FILTER_TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setFilterTab(tab)}
              className="text-xs px-2.5 py-1 rounded-full whitespace-nowrap font-medium transition-all"
              style={{
                background: filterTab === tab ? 'var(--accent)' : 'var(--bg-secondary)',
                color: filterTab === tab ? 'white' : 'var(--text-secondary)',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredConvs.map(conv => (
            <button
              key={conv.id}
              onClick={() => setActiveId(conv.id)}
              className="w-full text-left p-3 flex items-start gap-3 transition-all hover:opacity-90"
              style={{
                background: activeId === conv.id ? 'rgba(255,92,0,0.08)' : 'transparent',
                borderLeft: activeId === conv.id ? '3px solid var(--accent)' : '3px solid transparent',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5"
                style={{ background: getColor(conv.customer) }}
              >
                {getInitials(conv.customer)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{conv.customer}</p>
                  <p className="text-xs flex-shrink-0" style={{ color: 'var(--text-secondary)' }}>{conv.timestamp}</p>
                </div>
                <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>{conv.lastMessage}</p>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className="badge text-xs" style={{ background: `${STATUS_COLORS[conv.status]}20`, color: STATUS_COLORS[conv.status] }}>
                    {conv.status === 'IA Ativa' && (
                      <span className="ia-ativa-pulse inline-block w-1.5 h-1.5 rounded-full mr-1" style={{ background: STATUS_COLORS['IA Ativa'] }} />
                    )}
                    {conv.status}
                  </span>
                  {conv.unread > 0 && (
                    <span className="ml-auto text-xs font-bold rounded-full px-1.5 py-0.5 text-white" style={{ background: 'var(--accent)', fontSize: 10 }}>
                      {conv.unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Middle: Chat ────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {activeConv && (
          <>
            {/* Header */}
            <div
              className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
              style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-card)' }}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                style={{ background: getColor(activeConv.customer) }}
              >
                {getInitials(activeConv.customer)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{activeConv.customer}</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{activeConv.phone}</p>
              </div>
              <span className="badge text-xs" style={{ background: `${STATUS_COLORS[activeConv.status]}20`, color: STATUS_COLORS[activeConv.status] }}>
                {activeConv.status}
              </span>
              <div className="flex items-center gap-1 ml-1">
                <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: '#25D366' }}>
                  <svg viewBox="0 0 24 24" width="11" height="11" fill="white">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                </div>
                <button className="w-7 h-7 rounded-lg flex items-center justify-center hover:opacity-70" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                  <MoreVertical size={14} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ background: 'var(--bg-primary)' }}>
              {activeConv.messages.map((msg, i) => {
                if (msg.type === 'system') {
                  return (
                    <div key={msg.id} className="flex justify-center">
                      <span className="text-xs px-3 py-1 rounded-full" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                        {msg.content}
                      </span>
                    </div>
                  );
                }

                if (msg.type === 'image') {
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className="flex justify-start gap-2"
                    >
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-1"
                        style={{ background: getColor(activeConv.customer) }}
                      >
                        {getInitials(activeConv.customer)}
                      </div>
                      <div>
                        <PixReceipt
                          bank={msg.bank ?? 'Banco'}
                          amount={msg.imageAmount ?? ''}
                          timestamp={msg.timestamp}
                        />
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{msg.timestamp}</p>
                      </div>
                    </motion.div>
                  );
                }

                const isLeft = msg.type === 'customer';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className={`flex ${isLeft ? 'justify-start' : 'justify-end'} gap-2`}
                  >
                    {isLeft && (
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-1"
                        style={{ background: getColor(activeConv.customer) }}
                      >
                        {getInitials(activeConv.customer)}
                      </div>
                    )}
                    <div style={{ maxWidth: '72%' }}>
                      {!isLeft && msg.agentName && (
                        <div className="text-xs mb-0.5 flex items-center gap-1 justify-end">
                          {msg.type === 'ai' && <span className="font-semibold" style={{ color: '#3B82F6' }}>🤖 {msg.agentName} IA</span>}
                          {msg.type === 'agent' && <span className="font-semibold" style={{ color: 'var(--accent)' }}>{msg.agentName}</span>}
                        </div>
                      )}
                      <div
                        className="px-3 py-2 text-sm whitespace-pre-line"
                        style={{
                          background: isLeft
                            ? 'var(--bg-secondary)'
                            : msg.type === 'ai'
                              ? 'rgba(59,130,246,0.15)'
                              : 'rgba(255,92,0,0.15)',
                          borderRadius: isLeft ? '12px 12px 12px 0' : '12px 12px 0 12px',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {msg.content}
                      </div>
                      <p className={`text-xs mt-0.5 ${isLeft ? 'text-left' : 'text-right'}`} style={{ color: 'var(--text-secondary)' }}>
                        {msg.timestamp}
                      </p>
                    </div>
                  </motion.div>
                );
              })}

              <AnimatePresence>
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-end gap-2"
                  >
                    <div className="px-4 py-3 rounded-xl flex gap-1 items-center" style={{ background: 'rgba(59,130,246,0.15)', borderRadius: '12px 12px 0 12px' }}>
                      <span className="typing-dot w-2 h-2 rounded-full" style={{ background: '#3B82F6' }} />
                      <span className="typing-dot w-2 h-2 rounded-full" style={{ background: '#3B82F6' }} />
                      <span className="typing-dot w-2 h-2 rounded-full" style={{ background: '#3B82F6' }} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Input bar */}
            <div
              className="p-3 flex-shrink-0 flex items-center gap-2"
              style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-card)' }}
            >
              {activeConv.status === 'IA Ativa' && (
                <button onClick={assumirAtendimento} className="btn-ghost text-xs py-1.5 px-3 whitespace-nowrap" style={{ fontSize: 11 }}>
                  Assumir Atendimento
                </button>
              )}
              <button className="w-7 h-7 rounded-lg flex items-center justify-center hover:opacity-70" style={{ color: 'var(--text-secondary)' }}>
                <Smile size={16} />
              </button>
              <button className="w-7 h-7 rounded-lg flex items-center justify-center hover:opacity-70" style={{ color: 'var(--text-secondary)' }}>
                <Paperclip size={16} />
              </button>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Digite uma mensagem..."
                className="input-field text-sm flex-1"
                style={{ height: 36 }}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95"
                style={{
                  background: input.trim() ? 'var(--accent)' : 'var(--bg-secondary)',
                  color: input.trim() ? 'white' : 'var(--text-secondary)',
                }}
              >
                <Send size={15} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
