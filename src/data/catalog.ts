import type { Course, ToolkitResource } from '../types/magistrapass';

export const FEATURED_COURSES: Course[] = [
  {
    id: 'ai-pedagogy-stellar-01',
    title: 'Diseño de Clases con IA Aplicada y Evaluación Auténtica',
    subtitle:
      'Curso práctico y pack de estudio para docentes activos: integrá asistentes de IA en tu planificación sin perder rigor pedagógico ni depender de archivos PDF sueltos.',
    instructor: 'Equipo Pedagógico MagistraPass · E4C',
    durationHours: 6,
    priceUsd: 24,
    priceUsdcStellar: 24,
    level: 'Inicial',
    studyPackItems: [
      'Guía práctica de diseño inverso asistido por IA',
      'Cuadernillo de 12 consignas evaluables a prueba de copia mecánica',
      'Checklist de criterios de evaluación formativa por competencias',
    ],
    credentialTitle: 'Docente Certificado en Diseño Didáctico con IA Aplicada',
    modules: [
      {
        id: 'mod-1',
        title: 'Diagnóstico áulico y definición de objetivos medibles',
        durationMinutes: 45,
        summary:
          'Cómo transformar un contenido curricular denso en 3 objetivos observables y verificables antes de abrir cualquier herramienta de IA.',
        classroomApplication:
          'Armá la matriz de objetivos de tu próxima unidad de 4 semanas en menos de 20 minutos.',
        deliverablePrompt:
          'Definí un objetivo observable para tu materia y una evidencia concreta que muestre comprensión real.',
      },
      {
        id: 'mod-2',
        title: 'Consignas activas y secuencias didácticas asistidas por IA',
        durationMinutes: 60,
        summary:
          'Patrones de prompts docentes para crear estudios de caso, debates guiados y actividades diferenciadas por nivel de dificultad.',
        classroomApplication:
          'Reemplazá cuestionarios memorísticos por una secuencia de resolución de problemas contextualizada.',
        deliverablePrompt:
          'Convertí una actividad tradicional de tu planificación en un caso práctico de 40 minutos.',
      },
      {
        id: 'mod-3',
        title: 'Rúbricas analíticas y devolución formativa ágil',
        durationMinutes: 50,
        summary:
          'Diseño de rúbricas de 4 niveles con descriptores claros y flujos de retroalimentación rápida para reducir la carga de corrección.',
        classroomApplication:
          'Generá una rúbrica reutilizable y criterios de devolución específicos para entregar en la clase siguiente.',
        deliverablePrompt:
          'Redactá 3 criterios de evaluación con niveles Inicial, En Proceso, Logrado y Destacado.',
      },
    ],
  },
  {
    id: 'verifiable-credentials-educators-02',
    title: 'Portafolio Docente Verificable y Herramientas Web3 sin Fricción',
    subtitle:
      'Aprendé cómo respaldar tu trayectoria de formación docente con credenciales verificables en Stellar y aprovechar tu billetera Pollar en alianzas institucionales.',
    instructor: 'Arquitectura & Educación MagistraPass',
    durationHours: 4,
    priceUsd: 19,
    priceUsdcStellar: 19,
    level: 'Intermedio',
    studyPackItems: [
      'Manual visual de credenciales verificables vs. certificados PDF estáticos',
      'Guía de portafolio profesional con enlace público y QR verificable',
      'Hoja de ruta hacia pases culturales y tokenización educativa',
    ],
    credentialTitle: 'Especialista en Portafolio Docente Verificable (Stellar)',
    modules: [
      {
        id: 'mod-v1',
        title: 'Por qué los certificados PDF locales pierden valor práctico',
        durationMinutes: 35,
        summary:
          'Análisis de fragilidad documental, verificación ante terceros y portabilidad real de la formación docente continua.',
        classroomApplication:
          'Auditá tus certificaciones actuales y ordená tu portafolio profesional verificable.',
        deliverablePrompt:
          'Identificá 3 instancias donde necesitaste demostrar tu formación docente ante una institución.',
      },
      {
        id: 'mod-v2',
        title: 'Identidad operativa con Pollar y verificación on-chain en Stellar',
        durationMinutes: 45,
        summary:
          'Cómo funciona una billetera embebida sin frases semilla expuestas y qué información pública valida un enlace QR en Stellar.',
        classroomApplication:
          'Compartí tu enlace verificable en tu CV docente, LinkedIn o presentación institucional.',
        deliverablePrompt:
          'Probá el flujo de verificación pública con código QR y comprobá el hash de transacción.',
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
