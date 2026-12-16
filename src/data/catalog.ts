import type {
  Course,
  CulturalAlliancePartner,
  ToolkitResource,
} from '../types/magistrapass';

export const FEATURED_COURSES: Course[] = [
  // =========================================================================
  // TRACK 1: INTELIGENCIA ARTIFICIAL (3 NIVELES)
  // =========================================================================
  {
    id: 'ai-inicial-01',
    track: 'IA',
    modality: 'presencial',
    venueLabel: 'Sede CABA · Casa de la Cultura',
    title: 'IA Inicial',
    subtitle:
      'Primeros pasos prácticos con inteligencia artificial para docentes activos: ahorrá tiempo en planificación semanal, consignas claras y materiales didácticos sin perder tu criterio pedagógico.',
    instructor: 'Equipo Pedagógico MagistraPass · Elsa Miranda',
    durationHours: 4,
    priceArs: 5000,
    level: 'Inicial',
    studyPackItems: [
      'Guía rápida de prompts docentes listos para copiar y adaptar',
      'Checklist de privacidad docente (cero datos personales de alumnos)',
      'Cuadernillo de 10 actividades rápidas para distintas materias',
    ],
    credentialTitle: 'Docente Certificado en Inteligencia Artificial Inicial',
    modules: [
      {
        id: 'ai1-mod-1',
        title: 'Fundamentos prácticos de la IA generativa en la tarea docente',
        durationMinutes: 40,
        summary:
          'Cómo funcionan los modelos de lenguaje, qué tareas aceleran mejor en planificación y qué límites tenés que cuidar siempre como docente.',
        classroomApplication:
          'Armá en 15 minutos un banco de ejemplos y preguntas disparadoras para tu próxima clase.',
        deliverablePrompt:
          'Elegí una unidad de tu materia y anotá 2 tareas repetitivas donde la IA te ahorraría tiempo.',
      },
      {
        id: 'ai1-mod-2',
        title: 'Prompts claros para consignas, guías de estudio y adaptaciones',
        durationMinutes: 45,
        summary:
          'Estructura simple de 4 elementos (rol, objetivo, nivel y formato) para obtener respuestas útiles y precisas desde el primer intento.',
        classroomApplication:
          'Generá dos versiones de una misma guía de lectura (introductoria y de profundización).',
        deliverablePrompt:
          'Redactá un prompt estructurado para preparar la apertura de tu próxima clase.',
      },
      {
        id: 'ai1-mod-3',
        title: 'Uso responsable, verificación de fuentes y buenas prácticas',
        durationMinutes: 35,
        summary:
          'Cómo detectar errores o invenciones (alucinaciones), citar correctamente y mantener el control pedagógico sin cargar datos sensibles.',
        classroomApplication:
          'Aplicá una lista de chequeo de 5 puntos antes de llevar cualquier material asistido por IA al aula.',
        deliverablePrompt:
          'Definí 3 reglas claras de verificación para revisar tus materiales asistidos por IA.',
      },
    ],
  },
  {
    id: 'ai-intermedio-02',
    track: 'IA',
    modality: 'virtual',
    venueLabel: '100% Online · A tu ritmo',
    title: 'IA Intermedio',
    subtitle:
      'Diseño inverso, evaluación auténtica y diferenciación didáctica con IA: transformá consignas tradicionales en casos situados con rúbricas analíticas y devoluciones ágiles.',
    instructor: 'Equipo Pedagógico MagistraPass · Elsa Miranda',
    durationHours: 6,
    priceArs: 15000,
    level: 'Intermedio',
    studyPackItems: [
      'Plantillas de secuencias didácticas de 80 minutos con diseño inverso',
      'Cuadernillo de 12 consignas evaluables a prueba de copia mecánica',
      'Banco de rúbricas analíticas de 4 niveles y devoluciones formativas',
    ],
    credentialTitle: 'Docente Certificado en Diseño Didáctico con IA Intermedio',
    modules: [
      {
        id: 'ai2-mod-1',
        title: 'Diagnóstico áulico y objetivos observables asistidos por IA',
        durationMinutes: 45,
        summary:
          'Cómo convertir contenidos curriculares densos en 3 objetivos medibles y evidencias concretas de comprensión.',
        classroomApplication:
          'Armá la matriz de objetivos de tu próxima unidad de 4 semanas en menos de 20 minutos.',
        deliverablePrompt:
          'Definí un objetivo observable para tu materia y la evidencia que demuestra comprensión real.',
      },
      {
        id: 'ai2-mod-2',
        title: 'Consignas activas, estudios de caso y diferenciación por niveles',
        durationMinutes: 60,
        summary:
          'Patrones de prompts docentes para crear debates guiados, simulaciones y andamiajes diferenciados sin multiplicar tu carga horaria.',
        classroomApplication:
          'Reemplazá un cuestionario memorístico por un caso práctico contextualizado de 40 minutos.',
        deliverablePrompt:
          'Convertí una actividad tradicional de tu planificación en un caso de toma de decisiones.',
      },
      {
        id: 'ai2-mod-3',
        title: 'Rúbricas analíticas y retroalimentación formativa ágil',
        durationMinutes: 50,
        summary:
          'Construcción de rúbricas con descriptores claros y flujos de devolución constructiva que reducen el tiempo de corrección.',
        classroomApplication:
          'Generá una rúbrica reutilizable lista para entregar antes del trabajo práctico.',
        deliverablePrompt:
          'Redactá 3 criterios de evaluación con niveles Inicial, En Proceso, Logrado y Destacado.',
      },
    ],
  },
  {
    id: 'ai-avanzado-03',
    track: 'IA',
    modality: 'virtual',
    venueLabel: '100% Online · En vivo + asincrónico',
    title: 'IA Avanzado',
    subtitle:
      'Flujos de trabajo con asistentes contextuales, auditoría de sesgos/alucinaciones y liderazgo pedagógico en proyectos institucionales con inteligencia artificial.',
    instructor: 'Equipo Pedagógico & Arquitectura MagistraPass',
    durationHours: 8,
    priceArs: 25000,
    level: 'Avanzado',
    studyPackItems: [
      'Guía de diseño de asistentes docentes acotados por contexto',
      'Protocolo de auditoría pedagógica de sesgos, alucinaciones y costo de tokens',
      'Plantilla de proyecto institucional de adopción responsable de IA',
    ],
    credentialTitle: 'Especialista Docente en Inteligencia Artificial Avanzada',
    modules: [
      {
        id: 'ai3-mod-1',
        title: 'Flujos multipaso y asistentes contextuales para planificación docente',
        durationMinutes: 60,
        summary:
          'Cómo encadenar objetivos, actividades, rúbricas y adaptaciones en un workflow repetible y trazable.',
        classroomApplication:
          'Diseñá un flujo completo de unidad didáctica reusable para todo el cuatrimestre.',
        deliverablePrompt:
          'Mapeá los 4 pasos de tu workflow docente ideal desde el temario hasta la devolución.',
      },
      {
        id: 'ai3-mod-2',
        title: 'Auditoría crítica: alucinaciones, sesgos, seguridad y huella energética',
        durationMinutes: 55,
        summary:
          'Evaluación rigurosa de respuestas de modelos, protección contra prompt injection y uso eficiente de recursos.',
        classroomApplication:
          'Realizá una prueba de estrés sobre una guía generada con IA para detectar sesgos o imprecisiones.',
        deliverablePrompt:
          'Documentá un caso donde corregiste un sesgo o error factual de un modelo de IA.',
      },
      {
        id: 'ai3-mod-3',
        title: 'Gobernanza y mentoría entre pares docentes',
        durationMinutes: 50,
        summary:
          'Cómo acompañar a colegas de tu departamento o institución para adoptar IA con criterios pedagógicos comunes.',
        classroomApplication:
          'Prepará un taller práctico de 45 minutos para compartir buenas prácticas con tu equipo docente.',
        deliverablePrompt:
          'Definí 3 acuerdos institucionales claros para el uso pedagógico de IA en tu área.',
      },
    ],
  },

  // =========================================================================
  // TRACK 2: BLOCKCHAIN Y TOKENIZACIÓN (3 NIVELES)
  // =========================================================================
  {
    id: 'blockchain-inicial-01',
    track: 'Blockchain y Tokenización',
    modality: 'presencial',
    venueLabel: 'Sede CABA · Taller práctico',
    title: 'Blockchain y Tokenización Inicial',
    subtitle:
      'Introducción clara y sin tecnicismos para docentes: entendé qué es blockchain, cómo funcionan las billeteras sin frases semilla con Pollar y por qué reemplazan a los certificados PDF.',
    instructor: 'Arquitectura & Educación MagistraPass',
    durationHours: 4,
    priceArs: 5000,
    level: 'Inicial',
    studyPackItems: [
      'Glosario visual de blockchain y Web3 en lenguaje cotidiano',
      'Guía práctica de billeteras embebidas (Pollar) sin frases semilla',
      'Comparativa: certificado PDF local vs. credencial verificable con QR',
    ],
    credentialTitle: 'Docente Certificado en Blockchain y Tokenización Inicial',
    modules: [
      {
        id: 'bc1-mod-1',
        title: 'Qué es un registro verificable y por qué los PDF locales se pierden',
        durationMinutes: 40,
        summary:
          'Explicación accesible de inmutabilidad, verificación pública y portabilidad real de tu formación docente.',
        classroomApplication:
          'Auditá tus certificados actuales y diseñá tu portafolio docente verificable.',
        deliverablePrompt:
          'Anotá 3 situaciones donde necesitaste demostrar tu capacitación ante una institución.',
      },
      {
        id: 'bc1-mod-2',
        title: 'Billeteras embebidas sin fricción con Pollar y seguridad básica',
        durationMinutes: 40,
        summary:
          'Cómo usar una dirección pública Stellar sin exponer claves privadas ni anotar frases semilla en papel.',
        classroomApplication:
          'Verificá tu dirección pública en Pollar y entendé qué datos son públicos y cuáles son privados.',
        deliverablePrompt:
          'Describí con tus palabras la diferencia entre una dirección pública (G...) y una clave privada.',
      },
      {
        id: 'bc1-mod-3',
        title: 'Introducción a la tokenización de activos y credenciales',
        durationMinutes: 40,
        summary:
          'Qué significa representar un derecho, pase cultural o credencial de forma digital y verificable.',
        classroomApplication:
          'Explorá casos cotidianos de tokenización útiles para docentes e instituciones culturales.',
        deliverablePrompt:
          'Proponé un ejemplo concreto donde un pase verificable con QR simplificaría un trámite docente.',
      },
    ],
  },
  {
    id: 'blockchain-intermedio-02',
    track: 'Blockchain y Tokenización',
    modality: 'virtual',
    venueLabel: '100% Online · A tu ritmo',
    title: 'Blockchain y Tokenización Intermedio',
    subtitle:
      'Profundizá en la red Stellar, verificación pública on-chain en Stellar Expert, pases verificables con QR y utilidad post-checkout para comunidades docentes.',
    instructor: 'Arquitectura & Educación MagistraPass',
    durationHours: 6,
    priceArs: 15000,
    level: 'Intermedio',
    studyPackItems: [
      'Guía paso a paso de Stellar Horizon, Testnet y Stellar Expert',
      'Manual de verificación pública sin integraciones (QR / enlace directo)',
      'Casos de uso: alianzas culturales y Pase Cultural Docente',
    ],
    credentialTitle: 'Docente Certificado en Ecosistema Stellar y Tokenización Intermedio',
    modules: [
      {
        id: 'bc2-mod-1',
        title: 'Arquitectura práctica de Stellar: cuentas, pagos en USDC y tarifas mínimas',
        durationMinutes: 50,
        summary:
          'Por qué Stellar es ideal para pagos educativos transparentes, conversión ARS/USDC y emisión de credenciales.',
        classroomApplication:
          'Inspeccioná una transacción real en Stellar Expert Testnet y leé sus campos principales.',
        deliverablePrompt:
          'Identificá el número de ledger, el memo y la cuenta emisora de una transacción de prueba.',
      },
      {
        id: 'bc2-mod-2',
        title: 'Credenciales verificables con hash SHA-256 y QR público',
        durationMinutes: 50,
        summary:
          'Cómo se garantiza que una credencial no fue alterada sin exponer información personal sensible on-chain.',
        classroomApplication:
          'Integrá tu enlace verificable de MagistraPass en tu CV profesional o perfil de LinkedIn.',
        deliverablePrompt:
          'Explicá por qué guardar un digest SHA-256 protege la privacidad y prueba autenticidad.',
      },
      {
        id: 'bc2-mod-3',
        title: 'Utilidad post-checkout: desbloqueo de toolkits y pases culturales',
        durationMinutes: 50,
        summary:
          'Cómo una misma billetera Pollar habilita recursos didácticos y futuras alianzas con instituciones culturales.',
        classroomApplication:
          'Diseñá un mapa de beneficios verificables para docentes de tu red o distrito.',
        deliverablePrompt:
          'Imaginá 2 beneficios institucionales o culturales que podrían validarse con tu QR docente.',
      },
    ],
  },
  {
    id: 'blockchain-avanzado-03',
    track: 'Blockchain y Tokenización',
    modality: 'virtual',
    venueLabel: '100% Online · Laboratorio guiado',
    title: 'Blockchain y Tokenización Avanzado',
    subtitle:
      'Contratos inteligentes Soroban en Stellar, activos del mundo real (RWA) y tesorería tokenizada con Etherfuse Stablebonds para formación avanzada de docentes y referentes.',
    instructor: 'Arquitectura & Educación MagistraPass',
    durationHours: 8,
    priceArs: 25000,
    level: 'Avanzado',
    studyPackItems: [
      'Guía arquitectónica de contratos Soroban y validación de estados on-chain',
      'Cuaderno técnico de activos RWA y Etherfuse Stablebonds en Stellar',
      'Checklist de seguridad Web3 (OWASP Top 10 y custodia delegada)',
    ],
    credentialTitle: 'Especialista Docente en Soroban, RWA y Tokenización Avanzada',
    modules: [
      {
        id: 'bc3-mod-1',
        title: 'Contratos inteligentes en Stellar Soroban: estados, eventos y autorización',
        durationMinutes: 60,
        summary:
          'Cómo funcionan `require_auth`, la protección contra duplicados y las transiciones de estado verificables (como `claim_educator_credential` y `unlock_toolkit_pass`).',
        classroomApplication:
          'Auditá los eventos `CredentialClaimed` y `ToolkitUnlocked` emitidos por el contrato en Testnet.',
        deliverablePrompt:
          'Describí qué regla de negocio protege cada función pública del contrato de MagistraPass.',
      },
      {
        id: 'bc3-mod-2',
        title: 'Tokenización de activos reales (RWA) y Etherfuse Stablebonds en Stellar',
        durationMinutes: 60,
        summary:
          'Introducción a bonos soberanos tokenizados, preservación de capital y flujos transparentes de tesorería institucional.',
        classroomApplication:
          'Analizá un caso comparativo entre ahorro tradicional, stablecoins y Stablebonds regulados en Stellar.',
        deliverablePrompt:
          'Señalá 3 criterios de transparencia y cumplimiento para evaluar un activo tokenizado RWA.',
      },
      {
        id: 'bc3-mod-3',
        title: 'Seguridad Web3, privacidad y diseño de capacitaciones institucionales',
        durationMinutes: 55,
        summary:
          'Principios de cero custodia de claves privadas en base de datos, Row-Level Security y formación docente continua.',
        classroomApplication:
          'Armá una propuesta de capacitación en tecnología blockchain para colegas de nivel superior.',
        deliverablePrompt:
          'Definí un checklist de 4 controles de seguridad imprescindibles en una plataforma educativa Web3.',
      },
    ],
  },

  // =========================================================================
  // TRACK 3: LEY 7018 — EDUCACIÓN DIGITAL INTEGRAL (EDI, CABA)
  // =========================================================================
  {
    id: 'ley-7018-edi-integral',
    track: 'Ley 7018 (EDI)',
    modality: 'presencial',
    venueLabel: 'Sede CABA · Encuentros presenciales',
    title: 'Ley 7018 (EDI) — Curso Integral para Docentes',
    subtitle:
      'Formación docente integral alineada artículo por artículo con la Ley 7018 de Educación Digital Integral (sancionada el 5/11/2026): principios EDI, gobernanza de IA, rol FPD/RPD y prevención digital.',
    instructor: 'Especialistas en Política Educativa Digital · Elsa Miranda',
    durationHours: 8,
    priceArs: 20000,
    level: 'Integral',
    studyPackItems: [
      'Guía comentada para docentes de la Ley 7018 (Arts. 1 a 29 y Cláusulas Transitorias)',
      'Matriz de gobernanza y evaluación de riesgos de IA en el aula (Arts. 5–7)',
      'Hoja de ruta operativa para Referentes y Facilitadores Pedagógicos Digitales (FPD)',
    ],
    credentialTitle: 'Docente Certificado en Ley 7018 — Educación Digital Integral (EDI)',
    modules: [
      {
        id: 'edi-mod-1',
        title: 'Objeto, finalidad y principios de la EDI (Arts. 1–4)',
        durationMinutes: 50,
        summary:
          'Marco legal y pedagógico de la Educación Digital Integral: ciudadanía digital crítica, bienestar digital, prevención de la violencia digital y protección de datos.',
        classroomApplication:
          'Integrá los principios de ciudadanía y bienestar digital en el encuadre anual de tu materia sin recargar el programa.',
        deliverablePrompt:
          'Elegí un principio de los Arts. 1–4 y describí cómo lo traducirías en una práctica concreta de tu planificación docente.',
      },
      {
        id: 'edi-mod-2',
        title: 'Criterios y gobernanza de IA en educación (Arts. 5–7)',
        durationMinutes: 60,
        summary:
          'Privacidad, transparencia, pertinencia pedagógica, centralidad docente y evaluación crítica de riesgos: alucinaciones, juicio crítico e impacto energético y ambiental.',
        classroomApplication:
          'Aplicá una matriz de pertinencia pedagógica y evaluación de riesgos antes de incorporar una herramienta de IA en tus secuencias.',
        deliverablePrompt:
          'Evaluá una herramienta de IA que conozcas usando los criterios de los Arts. 5–7 (privacidad, centralidad docente y riesgos).',
      },
      {
        id: 'edi-mod-3',
        title: 'Implementación institucional y roles docentes (Arts. 8–13 y Cláusulas Transitorias)',
        durationMinutes: 55,
        summary:
          'Formación docente continua, producción y selección de materiales didácticos, y funciones y dimensiones del Referente Pedagógico Digital / Facilitador Pedagógico Digital (FPD).',
        classroomApplication:
          'Diseñá un esquema de articulación entre tu cátedra y el Referente o Facilitador Pedagógico Digital (FPD) de tu institución.',
        deliverablePrompt:
          'Anotá 3 acciones concretas de articulación con el FPD/RPD para fortalecer materiales didácticos digitales.',
      },
      {
        id: 'edi-mod-4',
        title: 'Prevención, comunidad educativa y Autoridad de Aplicación (Arts. 14–29)',
        durationMinutes: 55,
        summary:
          'Talleres y campañas de sensibilización, prevención de grooming, ciberacoso y apuestas online, articulación con la comunidad educativa y lineamientos del Ministerio de Educación como Autoridad de Aplicación.',
        classroomApplication:
          'Planificá una instancia preventiva e informativa para tu equipo docente y familias siguiendo los lineamientos oficiales de la Autoridad de Aplicación.',
        deliverablePrompt:
          'Esbozá un protocolo breve de orientación y prevención docente frente a situaciones de violencia digital o apuestas online.',
      },
    ],
  },
];

export const CLASSROOM_TOOLKIT_RESOURCES: ToolkitResource[] = [
  {
    id: 'tk-rubric-01',
    category: 'Rúbrica',
    title: 'Rúbrica Analítica de Evaluación Formativa (4 Niveles)',
    description:
      'Matriz lista para adaptar a cualquier materia con criterios de comprensión conceptual, transferencia práctica y argumentación.',
    estimatedTimeSaved: '45 min por unidad',
    content: `CRITERIO 1 — Comprensión del concepto central
- Destacado (4): Explica el concepto con vocabulario preciso y lo conecta con otros temas de la unidad.
- Logrado (3): Explica el concepto correctamente usando ejemplos propios.
- En proceso (2): Reconoce la definición básica pero necesita guía para aplicarla.
- Inicial (1): Confunde términos clave o reproduce fragmentos sin articulación.

CRITERIO 2 — Aplicación a una situación práctica
- Destacado (4): Resuelve el caso proponiendo una alternativa justificada y detecta supuestos.
- Logrado (3): Aplica el procedimiento adecuado para resolver el caso completo.
- En proceso (2): Aplica parcialmente el procedimiento con errores menores.
- Inicial (1): No logra vincular la consigna con los contenidos trabajados.

CRITERIO 3 — Revisión y mejora tras la devolución
- Destacado (4): Incorpora la retroalimentación y fundamenta los cambios realizados.
- Logrado (3): Corrige los puntos señalados con claridad.
- En proceso (2): Realiza ajustes superficiales.
- Inicial (1): Mantiene la entrega original sin revisión.`,
  },
  {
    id: 'tk-template-02',
    category: 'Plantilla de Clase',
    title: 'Plantilla de Secuencia Didáctica de 80 Minutos (Diseño Inverso)',
    description:
      'Estructura modular dividida en apertura problematizadora, exploración guiada, producción breve y cierre metacognitivo.',
    estimatedTimeSaved: '60 min por semana',
    content: `SECUENCIA DIDÁCTICA — 80 MINUTOS
1. Propósito observable de la clase (1 oración):
   "Al finalizar la clase, el grupo podrá [verbo observable] sobre [contenido] mediante [evidencia]."

2. Apertura problematizadora (10 min):
   - Pregunta disparadora o caso breve real conectado con la materia.
   - Registro rápido de hipótesis previas en pizarrón o documento compartido.

3. Desarrollo guiado y modelado docente (25 min):
   - Explicación estructurada con 1 ejemplo resuelto paso a paso y 1 contraejemplo.

4. Producción activa en parejas o grupos breves (30 min):
   - Consigna con criterio visible de la rúbrica.
   - Intervención docente focalizada en destrabar obstáculos conceptuales.

5. Cierre y ticket de salida (15 min):
   - Puesta en común de 2 producciones.
   - Ticket de salida: "1 idea que quedó clara + 1 duda concreta para la próxima clase."`,
  },
  {
    id: 'tk-prompt-03',
    category: 'Workflow de IA',
    title: 'Workflow de Prompts Docentes para Planificación y Diferenciación',
    description:
      'Tres prompts reutilizables y acotados para preparar casos prácticos, adaptar lecturas y redactar criterios de devolución.',
    estimatedTimeSaved: '90 min por semana',
    content: `PROMPT 1 — Generador de caso práctico situado
"Actuá como especialista en diseño didáctico. Materia: [tu materia]. Tema: [tema]. Objetivo observable: [objetivo]. Creá 1 caso práctico realista de 150 palabras con 3 preguntas progresivas (comprensión, análisis y toma de decisión) que no puedan responderse solo copiando definiciones."

PROMPT 2 — Adaptación de material por nivel de profundidad
"Reescribí el siguiente texto base en dos versiones manteniendo el rigor conceptual: (A) versión de lectura guiada con glosario de 5 términos clave y (B) versión de profundización con 2 preguntas críticas al final. No inventes datos externos."

PROMPT 3 — Banco de devoluciones formativas rápidas
"A partir de esta rúbrica [pegar criterios], redactá 3 comentarios constructivos breves (máximo 40 palabras cada uno) para el nivel 'En proceso', indicando siempre: qué está bien logrado, qué ajustar y cuál es el próximo paso concreto."`,
  },
];

export const CULTURAL_ALLIANCE_PARTNERS: CulturalAlliancePartner[] = [
  {
    id: 'ally-casa-cultura',
    name: 'Casa de la Cultura',
    category: 'Centro Cultural',
    city: 'Alianza Piloto · Red Cultural Docente',
    benefit:
      'Acceso preferencial para docentes activos a muestras, conversatorios pedagógicos y ciclos culturales con validación QR instantánea.',
    verificationMode: 'QR sin integración (Stellar Horizon)',
  },
  {
    id: 'ally-museos-educativos',
    name: 'Red de Museos y Espacios de Ciencia y Arte',
    category: 'Museo',
    city: 'CABA & Red Federal',
    benefit:
      'Ingreso bonificado para docentes acreditados y acceso anticipado a visitas preparatorias de recorridos didácticos.',
    verificationMode: 'QR sin integración (Stellar Horizon)',
  },
  {
    id: 'ally-bibliotecas-auditorios',
    name: 'Bibliotecas Pedagógicas y Auditorios Culturales',
    category: 'Biblioteca y Auditorio',
    city: 'Red Institucional',
    benefit:
      'Reserva prioritaria en talleres presenciales, ciclos de lectura y jornadas de innovación educativa.',
    verificationMode: 'QR sin integración (Stellar Horizon)',
  },
];
