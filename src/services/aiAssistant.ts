import type { AIMessage, AIWorkflowContext } from '../types/magistrapass';

const AI_PROXY_ENDPOINT = import.meta.env.VITE_AI_API_ENDPOINT?.trim() || '/api/assistant';

/**
 * OWASP A03: Sanitize raw multiline user input before passing to external APIs or logs.
 */
export function sanitizeEducatorPrompt(rawInput: string): string {
  return rawInput
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, 600);
}

export function getContextualQuickPrompts(ctx: AIWorkflowContext): string[] {
  if (!ctx.educatorConnected) {
    return [
      '¿Cómo funciona el acceso con Pollar sin frases semilla?',
      '¿Qué incluye el curso y el toolkit docente?',
    ];
  }
  if (!ctx.coursePurchased) {
    return [
      '¿Qué voy a poder aplicar en mi próxima clase con este curso?',
      '¿Por qué la billetera del checkout sirve después para el toolkit?',
    ];
  }
  if (ctx.completedModulesCount < ctx.totalModulesCount) {
    return [
      'Ayudame a adaptar el módulo actual a mi materia',
      '¿Cómo armo una consigna evaluable sin copia mecánica?',
    ];
  }
  if (!ctx.credentialIssued) {
    return [
      '¿Qué datos quedan en Stellar al reclamar mi credencial?',
      '¿Cómo reemplaza esto al certificado PDF tradicional?',
    ];
  }
  return [
    '¿Cómo combino la rúbrica y la plantilla del toolkit esta semana?',
    '¿Cómo comparto mi QR verificable con una institución?',
  ];
}

function buildLocalContextualReply(
  sanitizedPrompt: string,
  ctx: AIWorkflowContext
): Omit<AIMessage, 'id' | 'role' | 'timestamp'> {
  const lower = sanitizedPrompt.toLowerCase();

  if (lower.includes('pollar') || lower.includes('semilla') || lower.includes('wallet') || lower.includes('billetera')) {
    return {
      content: ctx.educatorConnected
        ? `Tu sesión docente está conectada con Pollar (${ctx.stellarPublicKey?.slice(0, 6)}…${ctx.stellarPublicKey?.slice(-6)}). Pollar gestiona la custodia de tu billetera Stellar sin pedirte frases semilla ni guardar claves privadas en Supabase. Esa misma dirección sirve para el checkout, tu credencial en Stellar y el desbloqueo del toolkit.`
        : 'Con Pollar iniciás sesión con tu correo docente o Google y obtenés una billetera Stellar lista para operar sin manejar frases semilla. Ninguna clave privada se guarda en la app ni en Supabase.',
      suggestedAction: ctx.educatorConnected
        ? undefined
        : { label: 'Ir al catálogo y conectar Pollar', targetRoute: 'marketplace' },
    };
  }

  if (lower.includes('stellar') || lower.includes('pdf') || lower.includes('qr') || lower.includes('credencial')) {
    if (ctx.credentialIssued) {
      return {
        content:
          'Tu credencial ya está emitida en Stellar. Podés copiar el enlace público o mostrar el QR desde la pestaña "Credencial Stellar" para que cualquier institución verifique tu formación en segundos sin depender de un PDF guardado en tu computadora.',
        suggestedAction: { label: 'Abrir vista de verificación', targetRoute: 'verify' },
      };
    }
    if (ctx.completedModulesCount >= ctx.totalModulesCount && ctx.coursePurchased) {
      return {
        content:
          'Ya completaste todos los módulos del curso. Tu próximo paso es reclamar la credencial verificable en Stellar vinculada a tu billetera Pollar: solo registra el hash y tu dirección pública, y desbloquea automáticamente tu Toolkit Docente.',
        suggestedAction: { label: 'Reclamar credencial en Stellar', targetRoute: 'credential' },
      };
    }
    return {
      content: `Llevás ${ctx.completedModulesCount} de ${ctx.totalModulesCount} módulos completados en "${ctx.activeCourseTitle}". Al terminar los módulos podrás emitir tu credencial verificable en Stellar con QR público.`,
      suggestedAction: { label: 'Continuar cursada', targetRoute: 'course' },
    };
  }

  if (lower.includes('cultural') || lower.includes('casa de la cultura') || lower.includes('pase')) {
    if (ctx.credentialIssued) {
      return {
        content:
          'Tu Pase Cultural Docente ya está activo. Podés mostrar su QR desde la pestaña "Pase Cultural" en Casa de la Cultura y espacios culturales aliados para validación instantánea en Stellar Horizon sin integraciones ni trámites en papel.',
        suggestedAction: { label: 'Abrir Pase Cultural', targetRoute: 'cultural-pass' },
      };
    }
    return {
      content:
        'El Pase Cultural Docente se activa automáticamente con tu misma billetera Pollar ni bien emitís tu credencial verificable en Stellar. Permite validar tu condición de docente activo por QR en alianzas culturales como Casa de la Cultura.',
      suggestedAction: { label: 'Ver Pase Cultural', targetRoute: 'cultural-pass' },
    };
  }

  if (lower.includes('rúbrica') || lower.includes('rubrica') || lower.includes('toolkit') || lower.includes('plantilla')) {
    if (ctx.toolkitUnlocked) {
      return {
        content:
          'Tu Toolkit Docente está desbloqueado. Te sugiero empezar tomando la "Plantilla de Secuencia Didáctica de 80 Minutos", pegar el criterio 1 y 2 de la "Rúbrica Analítica" en la consigna y usar el Prompt 1 del workflow de IA para generar un caso situado de tu materia.',
        suggestedAction: { label: 'Abrir Toolkit Docente', targetRoute: 'toolkit' },
      };
    }
    return {
      content:
        'El Toolkit Docente (rúbricas analíticas, plantilla de clase de 80 minutos y workflows de prompts) se desbloquea automáticamente con tu misma billetera Pollar ni bien emitís la credencial en Stellar.',
      suggestedAction: ctx.coursePurchased
        ? { label: 'Ver progreso del curso', targetRoute: 'course' }
        : { label: 'Explorar curso y checkout', targetRoute: 'marketplace' },
    };
  }

  if (lower.includes('7018') || lower.includes('edi') || lower.includes('fpd') || lower.includes('ley')) {
    return {
      content:
        'El curso integral de Ley 7018 (Educación Digital Integral — EDI, $20.000 ARS) cubre en 4 módulos: principios de ciudadanía y bienestar digital (Arts. 1–4), gobernanza y riesgos de IA con centralidad docente (Arts. 5–7), implementación institucional y rol FPD/RPD (Arts. 8–13), y prevención digital junto a la Autoridad de Aplicación (Arts. 14–29).',
      suggestedAction: { label: 'Ver Catálogo de Cursos', targetRoute: 'marketplace' },
    };
  }

  if (lower.includes('consigna') || lower.includes('materia') || lower.includes('adaptar') || lower.includes('clase')) {
    return {
      content: `Para aplicar "${ctx.activeCourseTitle}" en tu próxima clase, probá esta estructura en 3 pasos: (1) definí 1 objetivo observable en una oración, (2) proponé un caso breve donde el grupo deba justificar una decisión en lugar de copiar definiciones, y (3) entregá 3 criterios de evaluación antes de empezar.`,
      suggestedAction: ctx.coursePurchased
        ? { label: 'Seguir en Mi Curso', targetRoute: 'course' }
        : { label: 'Adquirir curso con Pollar', targetRoute: 'marketplace' },
    };
  }

  // Default state-aware guidance along the MVP path: checkout -> course -> Stellar credential -> toolkit unlock
  if (!ctx.educatorConnected) {
    return {
      content:
        'Estoy leyendo tu estado actual: todavía no conectaste tu acceso docente. Iniciá sesión con Pollar para adquirir tu primer curso y preparar tu billetera Stellar.',
      suggestedAction: { label: 'Ir al Catálogo', targetRoute: 'marketplace' },
    };
  }
  if (!ctx.coursePurchased) {
    return {
      content: `Hola ${ctx.educatorName ?? 'docente'}. Tu billetera Pollar ya está activa. El siguiente paso es completar el checkout de "${ctx.activeCourseTitle}" para habilitar los módulos prácticos y el pack de estudio.`,
      suggestedAction: { label: 'Completar checkout', targetRoute: 'marketplace' },
    };
  }
  if (ctx.completedModulesCount < ctx.totalModulesCount) {
    return {
      content: `Tenés ${ctx.completedModulesCount}/${ctx.totalModulesCount} módulos completados en "${ctx.activeCourseTitle}". Completá los módulos restantes para habilitar la emisión de tu credencial verificable en Stellar.`,
      suggestedAction: { label: 'Ir a Mi Curso', targetRoute: 'course' },
    };
  }
  if (!ctx.credentialIssued) {
    return {
      content:
        '¡Curso completo! Ahora podés emitir tu credencial on-chain en Stellar con un clic. Inmediatamente después se desbloqueará tu Toolkit Docente.',
      suggestedAction: { label: 'Emitir credencial Stellar', targetRoute: 'credential' },
    };
  }
  return {
    content:
      'Completaste todo el recorrido MVP: tu credencial está verificada en Stellar y tu Toolkit Docente está disponible. Podés copiar cualquiera de las plantillas o probar la vista pública de verificación por QR.',
    suggestedAction: { label: 'Usar Toolkit Docente', targetRoute: 'toolkit' },
  };
}

/**
 * Context-aware educator AI query.
 * Calls the secure server-side /api/assistant proxy (API keys stay strictly server-side, OWASP A05).
 * Gracefully falls back to the local workflow-scoped educator guide if no LLM key is set yet.
 */
export async function askEducatorAssistant(
  rawPrompt: string,
  context: AIWorkflowContext
): Promise<AIMessage> {
  const sanitizedPrompt = sanitizeEducatorPrompt(rawPrompt);

  try {
    const response = await fetch(AI_PROXY_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: sanitizedPrompt,
        workflowContext: context,
      }),
    });
    if (response.ok) {
      const data = (await response.json()) as { reply?: string | null };
      if (data.reply) {
        const localHint = buildLocalContextualReply(sanitizedPrompt, context);
        return {
          id: `ai_${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          suggestedAction: localHint.suggestedAction,
          timestamp: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
        };
      }
    }
  } catch {
    // Graceful fallback to local workflow-scoped assistant
  }

  await new Promise((resolve) => setTimeout(resolve, 220));
  const local = buildLocalContextualReply(sanitizedPrompt, context);

  return {
    id: `ai_${Date.now()}`,
    role: 'assistant',
    content: local.content,
    suggestedAction: local.suggestedAction,
    timestamp: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
  };
}
