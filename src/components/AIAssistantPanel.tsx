import { useState, type FormEvent } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';
import { askEducatorAssistant, getContextualQuickPrompts } from '../services/aiAssistant';
import type { AIMessage, AIWorkflowContext, AppRoute } from '../types/magistrapass';

interface AIAssistantPanelProps {
  context: AIWorkflowContext;
  onNavigate: (route: AppRoute) => void;
}

const ROUTE_LABELS: Record<AppRoute, string> = {
  marketplace: 'Catálogo y Checkout',
  course: 'Mi Curso',
  credential: 'Credencial Stellar',
  toolkit: 'Toolkit Docente',
  verify: 'Verificación Pública',
};

export function AIAssistantPanel({ context, onNavigate }: AIAssistantPanelProps) {
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Soy tu asistente docente contextual. Leo en qué paso estás (checkout, curso, credencial en Stellar o toolkit) para ayudarte a bajar cada concepto al aula y completar las acciones on-chain sin fricción.',
      timestamp: 'Ahora',
    },
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);

  const quickPrompts = getContextualQuickPrompts(context);

  async function sendQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;

    const userMsg: AIMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setThinking(true);

    try {
      const reply = await askEducatorAssistant(trimmed, context);
      setMessages((prev) => [...prev, reply]);
    } finally {
      setThinking(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendQuestion(input);
  }

  return (
    <aside className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-cobalt-700">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink">Asistente Docente IA</h2>
            <p className="text-xs text-slate-500">Contextual · Pantalla: {ROUTE_LABELS[context.route]}</p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
          <span
            className={`rounded-full px-2 py-0.5 font-medium ${
              context.educatorConnected
                ? 'bg-emerald-50 text-verify-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {context.educatorConnected ? 'Pollar activo' : 'Sin sesión'}
          </span>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
            Módulos {context.completedModulesCount}/{context.totalModulesCount}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 font-medium ${
              context.credentialIssued
                ? 'bg-emerald-50 text-verify-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {context.credentialIssued ? 'Credencial Stellar' : 'Credencial pendiente'}
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-[420px]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-cobalt-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-ink'
              }`}
            >
              <p>{msg.content}</p>
              {msg.suggestedAction && (
                <button
                  type="button"
                  onClick={() => onNavigate(msg.suggestedAction!.targetRoute)}
                  className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-cobalt-700 shadow-sm ring-1 ring-slate-200 hover:bg-blue-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {msg.suggestedAction.label}
                </button>
              )}
            </div>
            <span className="mt-1 px-1 text-[10px] text-slate-400">{msg.timestamp}</span>
          </div>
        ))}
        {thinking && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
            Analizando tu paso actual…
          </div>
        )}
      </div>

      <div className="border-t border-slate-200 p-3">
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void sendQuestion(prompt)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-cobalt-700"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Consultá sobre tu clase o paso on-chain…"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:border-cobalt-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="submit"
            disabled={thinking || !input.trim()}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-cobalt-600 text-white transition hover:bg-cobalt-700 disabled:opacity-50"
            aria-label="Enviar consulta"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </aside>
  );
}
