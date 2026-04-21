export type Priority = 'Alta' | 'Média' | 'Baixa';
export type KanbanStage =
  | 'Interesse'
  | 'Orçamento Enviado'
  | 'Analisando'
  | 'Aguardando Pagamento'
  | 'Pagamento Confirmado'
  | 'Em Separação'
  | 'Entregue / Retirado'
  | 'Pós-venda';

export interface Product {
  name: string;
  qty: number;
  unitPrice: number;
}

export interface KanbanCard {
  id: string;
  customer: string;
  phone: string;
  email: string;
  products: Product[];
  total: number;
  stage: KanbanStage;
  priority: Priority;
  agent: string;
  hoursAgo: number;
  notes: string;
}

export type MessageType = 'customer' | 'ai' | 'agent' | 'system' | 'image';

export interface ChatMessage {
  id: string;
  type: MessageType;
  content: string;
  timestamp: string;
  agentName?: string;
  bank?: string;
  imageAmount?: string;
}

export interface Conversation {
  id: string;
  customer: string;
  phone: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
  status: 'IA Ativa' | 'Transferido' | 'Encerrado' | 'Aberta';
  stage: KanbanStage;
  messages: ChatMessage[];
  products: string[];
  quoteTotal: number;
  since: string;
}

export interface Notification {
  id: string;
  title: string;
  time: string;
  read: boolean;
}
