import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Store, Bell, Shield, Users, Palette } from 'lucide-react';

export function Configuracoes() {
  return (
    <div className="page-container">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto space-y-5"
      >
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>Configurações</h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>Gerencie as preferências do sistema</p>
        </div>

        {[
          {
            icon: Store,
            title: 'Dados da Loja',
            color: '#FF5C00',
            fields: [
              { label: 'Nome da loja', value: 'Oficina das Tintas' },
              { label: 'Slogan', value: 'Sua cor, nossa missão' },
              { label: 'WhatsApp', value: '(11) 99999-0000' },
              { label: 'Email', value: 'contato@oficinadastintas.com.br' },
            ],
          },
          {
            icon: Bell,
            title: 'Notificações',
            color: '#FFB800',
            fields: [
              { label: 'Novas conversas', value: 'Ativado' },
              { label: 'Pagamentos confirmados', value: 'Ativado' },
              { label: 'Transferências de IA', value: 'Ativado' },
            ],
          },
          {
            icon: Users,
            title: 'Equipe',
            color: '#3B82F6',
            fields: [
              { label: 'Saymon Azevedo', value: 'Admin' },
              { label: 'Thawan Silva', value: 'Atendente' },
              { label: 'Amanda Costa', value: 'Atendente' },
            ],
          },
          {
            icon: Shield,
            title: 'Segurança',
            color: '#00D4AA',
            fields: [
              { label: 'Autenticação 2FA', value: 'Ativado' },
              { label: 'Sessão ativa', value: 'Desktop · São Paulo' },
            ],
          },
        ].map(section => (
          <div key={section.title} className="card">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${section.color}20` }}>
                <section.icon size={15} style={{ color: section.color }} />
              </div>
              <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{section.title}</p>
            </div>
            <div className="space-y-3">
              {section.fields.map(field => (
                <div key={field.label} className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{field.label}</span>
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{field.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        <button className="btn-primary w-full py-3 justify-center" onClick={() => toast.success('Configurações salvas!')}>
          Salvar Alterações
        </button>
      </motion.div>
    </div>
  );
}
