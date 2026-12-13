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
  'cultural-pass': 'Pase Cultural',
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
    <aside className="flex h-full flex-col rounded-2xl border border-slate-800 bg-surface shadow-lg shadow-black/20">
      <div className="border-b border-slate-800 p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/20">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Asistente Docente IA</h2>
            <p className="text-xs text-slate-400">Contextual · Pantalla: {ROUTE_LABELS[context.route]}</p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
          <span
            className={`rounded-full px-2 py-0.5 font-medium ${
              context.educatorConnected
                ? 'bg-emerald-500/15 text-verify-400 ring-1 ring-emerald-400/25'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {context.educatorConnected ? 'Pollar activo' : 'Sin sesión'}
          </span>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 font-medium text-slate-300">
            Módulos {context.completedModulesCount}/{context.totalModulesCount}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 font-medium ${
              context.credentialIssued
                ? 'bg-emerald-500/15 text-verify-400 ring-1 ring-emerald-400/25'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {context.credentialIssued ? 'Credencial Stellar' : 'Credencial pendiente'}
          </span>
        </div>
      </div>

      <div className="max-h-[420px] flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-cobalt-600 text-white'
                  : 'border border-slate-800 bg-surfaceAlt text-slate-200'
              }`}
            >
              <p>{msg.content}</p>
              {msg.suggestedAction && (
                <button
                  type="button"
                  onClick={() => onNavigate(msg.suggestedAction!.targetRoute)}
                  className="mt-2.5 inline-flex items-center gap-1 rounded-lg bg-blue-500/15 px-2.5 py-1 text-xs font-semibold text-blue-300 ring-1 ring-blue-400/30 transition hover:bg-blue-500/25"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {msg.suggestedAction.label}
                </button>
              )}
            </div>
            <span className="mt-1 px-1 text-[10px] text-slate-500">{msg.timestamp}</span>
          </div>
        ))}
        {thinking && (
          <div className="rounded-xl border border-slate-800 bg-surfaceAlt px-3 py-2 text-xs text-slate-400">
            Analizando tu paso actual…
          </div>
        )}
      </div>

      <div className="border-t border-slate-800 p-3">
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void sendQuestion(prompt)}
              className="rounded-lg border border-slate-800 bg-canvas/70 px-2.5 py-1 text-left text-xs text-slate-300 transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-200"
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
            className="flex-1 rounded-lg border border-slate-700 bg-canvas px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
          <button
            type="submit"
            disabled={thinking || !input.trim()}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-cobalt-600 text-white transition hover:bg-cobalt-500 disabled:opacity-50"
            aria-label="Enviar consulta"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </aside>
  );
}
