import type {
  Course,
  CulturalAlliancePartner,
  OrganizerCohort,
  StellarCredential,
  ToolkitResource,
} from '../types/magistrapass';

/* -------------------------------------------------------------------------- */
/* 1. MI CURSO — Course Progress Graphics                                     */
/* -------------------------------------------------------------------------- */
interface CourseProgressGraphicsProps {
  course: Course;
  completedCount: number;
  coursePurchased: boolean;
  hasCredential: boolean;
}

export function CourseProgressGraphics({
  course,
  completedCount,
  coursePurchased,
  hasCredential,
}: CourseProgressGraphicsProps) {
  const totalModules = Math.max(course.modules.length, 1);
  const pct = Math.round((completedCount / totalModules) * 100);
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const filled = (pct / 100) * circumference;

  return (
    <div
      aria-label="Resumen gráfico de tu curso"
      className="grid grid-cols-1 gap-4 lg:grid-cols-3"
    >
      {/* Donut: Completion % */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-brandCyan-400/10 blur-2xl"
          aria-hidden="true"
        />
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandCyan-300/90">
          Avance del trayecto
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Progreso de módulos</h2>

        <div className="mt-4 flex items-center gap-5">
          <div className="relative h-24 w-24 shrink-0">
            <svg
              viewBox="0 0 100 100"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`Progreso del curso: ${pct}% (${completedCount} de ${totalModules} módulos)`}
            >
              <defs>
                <linearGradient id="mp-course-ring" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#22D3EE" />
                  <stop offset="100%" stopColor="#F7C948" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="50" r={radius} fill="none" stroke="#16234B" strokeWidth="11" />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="url(#mp-course-ring)"
                strokeWidth="11"
                strokeDasharray={`${filled} ${circumference}`}
                strokeLinecap="round"
              />
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold leading-none text-ink">{pct}%</span>
              <span className="mt-0.5 text-[10px] text-slate-400">
                {completedCount}/{totalModules}
              </span>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <p className="text-slate-300">
              Carga horaria:{' '}
              <strong className="font-semibold text-ink">{course.durationHours} hs</strong>
            </p>
            <p className="text-slate-300">
              Modalidad:{' '}
              <strong className="font-semibold text-brandCyan-300">
                {course.modality === 'presencial' ? 'Presencial' : 'Virtual'}
              </strong>
            </p>
            <p className="text-slate-300">
              Estado:{' '}
              <strong className="font-semibold text-brandGold-300">
                {hasCredential
                  ? 'Certificado'
                  : coursePurchased
                    ? 'En cursada'
                    : 'Pendiente de acceso'}
              </strong>
            </p>
          </div>
        </div>
      </div>

      {/* Node Graph: Module milestones */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandGold-400">
          Hoja de ruta
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Hitos hacia tu credencial</h2>

        <div className="mt-3">
          <svg
            viewBox="0 0 320 104"
            className="h-24 w-full"
            role="img"
            aria-label="Mapa de módulos hacia la credencial Stellar"
          >
            <defs>
              <linearGradient id="mp-course-path" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="65%" stopColor="#2B7FFF" />
                <stop offset="100%" stopColor="#F7C948" />
              </linearGradient>
            </defs>
            <line
              x1="34"
              y1="44"
              x2="286"
              y2="44"
              stroke="#1E2E5C"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <line
              x1="34"
              y1="44"
              x2={34 + (252 * pct) / 100}
              y2="44"
              stroke="url(#mp-course-path)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {course.modules.slice(0, 4).map((mod, idx, arr) => {
              const stepSpan = arr.length > 1 ? 185 / (arr.length - 1) : 0;
              const cx = 34 + idx * stepSpan;
              const isDone = idx < completedCount;
              return (
                <g key={mod.id}>
                  <circle
                    cx={cx}
                    cy="44"
                    r="13"
                    fill={isDone ? '#102A4C' : '#0F1836'}
                    stroke={isDone ? '#22D3EE' : '#334155'}
                    strokeWidth="2.5"
                  />
                  <text
                    x={cx}
                    y="48"
                    textAnchor="middle"
                    fill={isDone ? '#67E8F9' : '#94A3B8'}
                    fontSize="10"
                    fontWeight="700"
                  >
                    M{idx + 1}
                  </text>
                  <text x={cx} y="76" textAnchor="middle" fill="#CBD5E1" fontSize="9">
                    {isDone ? 'Listo' : 'Pend.'}
                  </text>
                </g>
              );
            })}
            {/* Final Stellar badge node */}
            <circle
              cx="286"
              cy="44"
              r="15"
              fill={hasCredential ? '#2A2310' : '#0F1836'}
              stroke={hasCredential || pct === 100 ? '#F7C948' : '#334155'}
              strokeWidth="2.5"
            />
            <text
              x="286"
              y="48"
              textAnchor="middle"
              fill={hasCredential || pct === 100 ? '#FDE073' : '#94A3B8'}
              fontSize="10"
              fontWeight="700"
            >
              QR
            </text>
            <text x="286" y="76" textAnchor="middle" fill="#FDE073" fontSize="9" fontWeight="600">
              Stellar
            </text>
          </svg>
        </div>
      </div>

      {/* Bars: Readiness */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-verify-400">
          Estado de habilitación
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Checklist de cursada</h2>

        <div className="mt-4 space-y-3">
          {[
            {
              label: 'Checkout Pollar',
              value: coursePurchased ? 'Confirmado' : 'Pendiente',
              width: coursePurchased ? 'w-full' : 'w-[12%]',
              bar: 'from-cobalt-500 to-brandCyan-400',
              text: coursePurchased ? 'text-brandCyan-300' : 'text-slate-400',
            },
            {
              label: 'Módulos completados',
              value: `${pct}%`,
              width: pct === 0 ? 'w-[8%]' : pct < 50 ? 'w-1/3' : pct < 100 ? 'w-3/4' : 'w-full',
              bar: 'from-brandGold-500 to-brandGold-300',
              text: 'text-brandGold-300',
            },
            {
              label: 'Credencial + Toolkit',
              value: hasCredential ? 'Emitida' : pct === 100 ? 'Lista para emitir' : 'Al 100%',
              width: hasCredential ? 'w-full' : pct === 100 ? 'w-[85%]' : 'w-[10%]',
              bar: 'from-verify-500 to-verify-400',
              text: hasCredential ? 'text-verify-400' : 'text-slate-400',
            },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">{item.label}</span>
                <span className={`font-mono font-semibold ${item.text}`}>{item.value}</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-canvas ring-1 ring-[#1E2E5C]">
                <div className={`h-full rounded-full bg-gradient-to-r ${item.bar} ${item.width}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. CREDENCIAL — Stellar Credential & Soroban Lifecycle Graphics            */
/* -------------------------------------------------------------------------- */
interface CredentialLifecycleGraphicsProps {
  hasSession: boolean;
  coursePurchased: boolean;
  courseCompleted: boolean;
  credential: StellarCredential | null;
}

export function CredentialLifecycleGraphics({
  hasSession,
  coursePurchased,
  courseCompleted,
  credential,
}: CredentialLifecycleGraphicsProps) {
  const stepsDone =
    (hasSession ? 1 : 0) + (coursePurchased ? 1 : 0) + (courseCompleted ? 1 : 0) + (credential ? 1 : 0);
  const pct = Math.round((stepsDone / 4) * 100);
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const filled = (pct / 100) * circumference;

  return (
    <div
      aria-label="Resumen gráfico de tu credencial en Stellar"
      className="grid grid-cols-1 gap-4 lg:grid-cols-3"
    >
      {/* Readiness Ring */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandCyan-300/90">
          Estado on-chain
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Avance de certificación</h2>

        <div className="mt-4 flex items-center gap-5">
          <div className="relative h-24 w-24 shrink-0">
            <svg
              viewBox="0 0 100 100"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`Requisitos de credencial completados: ${stepsDone} de 4`}
            >
              <circle cx="50" cy="50" r={radius} fill="none" stroke="#16234B" strokeWidth="11" />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={credential ? '#34D399' : '#22D3EE'}
                strokeWidth="11"
                strokeDasharray={`${filled} ${circumference}`}
                strokeLinecap="round"
              />
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold leading-none text-ink">{stepsDone}/4</span>
              <span className="mt-0.5 text-[10px] text-slate-400">pasos</span>
            </div>
          </div>

          <ul className="space-y-1.5 text-xs">
            <li className={hasSession ? 'text-brandCyan-300' : 'text-slate-400'}>
              • Billetera Pollar: <strong>{hasSession ? 'Lista' : 'Pendiente'}</strong>
            </li>
            <li className={coursePurchased ? 'text-brandCyan-300' : 'text-slate-400'}>
              • Checkout: <strong>{coursePurchased ? 'Confirmado' : 'Pendiente'}</strong>
            </li>
            <li className={courseCompleted ? 'text-brandGold-300' : 'text-slate-400'}>
              • Módulos: <strong>{courseCompleted ? 'Completos' : 'En curso'}</strong>
            </li>
            <li className={credential ? 'text-verify-400' : 'text-slate-400'}>
              • Registro Stellar: <strong>{credential ? 'Activo' : 'Sin emitir'}</strong>
            </li>
          </ul>
        </div>
      </div>

      {/* Soroban Lifecycle Flow */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandGold-400">
          Contrato inteligente Soroban
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Ciclo de vida verificable</h2>

        <div className="mt-3">
          <svg
            viewBox="0 0 320 104"
            className="h-24 w-full"
            role="img"
            aria-label="Ciclo de vida Soroban: Emisión, Desbloqueo, Atestación y Verificación QR"
          >
            <defs>
              <linearGradient id="mp-cred-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="50%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#F7C948" />
              </linearGradient>
            </defs>
            <path
              d="M 32 46 Q 100 18 160 46 T 288 46"
              fill="none"
              stroke="url(#mp-cred-grad)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {[
              { cx: 32, code: '01', title: 'Emisión', color: '#22D3EE' },
              { cx: 118, code: '02', title: 'Toolkit', color: '#2B7FFF' },
              { cx: 204, code: '03', title: 'Atestación', color: '#34D399' },
              { cx: 288, code: '04', title: 'QR Público', color: '#F7C948' },
            ].map((node) => (
              <g key={node.code}>
                <circle
                  cx={node.cx}
                  cy="46"
                  r="14"
                  fill="#0F1836"
                  stroke={node.color}
                  strokeWidth="2.5"
                />
                <text
                  x={node.cx}
                  y="50"
                  textAnchor="middle"
                  fill={node.color}
                  fontSize="10"
                  fontWeight="700"
                >
                  {node.code}
                </text>
                <text
                  x={node.cx}
                  y="78"
                  textAnchor="middle"
                  fill="#E2E8F0"
                  fontSize="9.5"
                  fontWeight="600"
                >
                  {node.title}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Security & Custody Bars */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-verify-400">
          Garantía criptográfica
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Respaldo sin fricción</h2>

        <div className="mt-4 space-y-3">
          {[
            {
              label: 'Integridad en Stellar Testnet',
              value: '100%',
              width: 'w-full',
              bar: 'from-cobalt-500 to-brandCyan-400',
              text: 'text-brandCyan-300',
            },
            {
              label: 'Validación QR sin cuentas',
              value: 'Inmediata',
              width: 'w-full',
              bar: 'from-brandGold-500 to-brandGold-300',
              text: 'text-brandGold-300',
            },
            {
              label: 'Claves privadas expuestas',
              value: '0%',
              width: 'w-[8%]',
              bar: 'from-verify-500 to-verify-400',
              text: 'text-verify-400',
            },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">{item.label}</span>
                <span className={`font-mono font-semibold ${item.text}`}>{item.value}</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-canvas ring-1 ring-[#1E2E5C]">
                <div className={`h-full rounded-full bg-gradient-to-r ${item.bar} ${item.width}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. TOOLKIT — Classroom Toolkit Graphics                                    */
/* -------------------------------------------------------------------------- */
interface ToolkitUtilityGraphicsProps {
  resources: ToolkitResource[];
  unlocked: boolean;
}

export function ToolkitUtilityGraphics({ resources, unlocked }: ToolkitUtilityGraphicsProps) {
  const rubrics = resources.filter((r) => r.category === 'Rúbrica').length;
  const templates = resources.filter((r) => r.category === 'Plantilla de Clase').length;
  const workflows = resources.filter((r) => r.category === 'Workflow de IA').length;
  const total = Math.max(resources.length, 1);

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const rLen = (rubrics / total) * circumference;
  const tLen = (templates / total) * circumference;
  const wLen = (workflows / total) * circumference;

  return (
    <div
      aria-label="Resumen gráfico del Toolkit Docente"
      className="grid grid-cols-1 gap-4 lg:grid-cols-3"
    >
      {/* Donut: Resource types */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandCyan-300/90">
          Composición del pack
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Herramientas didácticas</h2>

        <div className="mt-4 flex items-center gap-5">
          <div className="relative h-24 w-24 shrink-0">
            <svg
              viewBox="0 0 100 100"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`${resources.length} herramientas: ${rubrics} rúbricas, ${templates} plantillas y ${workflows} workflows IA`}
            >
              <circle cx="50" cy="50" r={radius} fill="none" stroke="#16234B" strokeWidth="11" />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#22D3EE"
                strokeWidth="11"
                strokeDasharray={`${Math.max(rLen - 2, 0)} ${circumference}`}
                strokeLinecap="round"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#2B7FFF"
                strokeWidth="11"
                strokeDasharray={`${Math.max(tLen - 2, 0)} ${circumference}`}
                strokeDashoffset={-rLen}
                strokeLinecap="round"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#F7C948"
                strokeWidth="11"
                strokeDasharray={`${Math.max(wLen - 2, 0)} ${circumference}`}
                strokeDashoffset={-(rLen + tLen)}
                strokeLinecap="round"
              />
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold leading-none text-ink">{resources.length}</span>
              <span className="mt-0.5 text-[10px] text-slate-400">recursos</span>
            </div>
          </div>

          <ul className="flex-1 space-y-2 text-xs">
            <li className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-brandCyan-400" />
                Rúbricas
              </span>
              <span className="font-mono font-semibold text-brandCyan-300">{rubrics}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-cobalt-500" />
                Plantillas
              </span>
              <span className="font-mono font-semibold text-cobalt-400">{templates}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-brandGold-400" />
                Workflows IA
              </span>
              <span className="font-mono font-semibold text-brandGold-300">{workflows}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Unlock flow */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandGold-400">
          Utilidad de billetera
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Desbloqueo automático</h2>

        <div className="mt-3">
          <svg
            viewBox="0 0 320 104"
            className="h-24 w-full"
            role="img"
            aria-label="Flujo de desbloqueo del Toolkit desde tu billetera Pollar y credencial Stellar"
          >
            <line x1="42" y1="46" x2="278" y2="46" stroke="#1E2E5C" strokeWidth="3.5" />
            <line
              x1="42"
              y1="46"
              x2={unlocked ? '278' : '160'}
              y2="46"
              stroke={unlocked ? '#34D399' : '#22D3EE'}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {[
              { cx: 42, label: 'Pollar', sub: 'Billetera', stroke: '#22D3EE' },
              { cx: 160, label: 'Stellar', sub: 'Credencial', stroke: '#2B7FFF' },
              {
                cx: 278,
                label: 'Aula',
                sub: unlocked ? 'Desbloqueado' : 'Al certificar',
                stroke: unlocked ? '#F7C948' : '#475569',
              },
            ].map((node, i) => (
              <g key={node.label}>
                <circle cx={node.cx} cy="46" r="14" fill="#0F1836" stroke={node.stroke} strokeWidth="2.5" />
                <text x={node.cx} y="50" textAnchor="middle" fill={node.stroke} fontSize="10" fontWeight="700">
                  {i + 1}
                </text>
                <text x={node.cx} y="77" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600">
                  {node.label}
                </text>
                <text x={node.cx} y="91" textAnchor="middle" fill="#94A3B8" fontSize="8.5">
                  {node.sub}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Bars: Classroom readiness */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-verify-400">
          Aplicación práctica
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Listos para copiar y usar</h2>

        <div className="mt-4 space-y-3">
          {[
            {
              label: 'Estado de acceso',
              value: unlocked ? 'Desbloqueado' : 'Bloqueado',
              width: unlocked ? 'w-full' : 'w-[15%]',
              bar: unlocked ? 'from-verify-500 to-verify-400' : 'from-slate-600 to-slate-500',
              text: unlocked ? 'text-verify-400' : 'text-slate-400',
            },
            {
              label: 'Copiado en 1 clic',
              value: '100%',
              width: 'w-full',
              bar: 'from-cobalt-500 to-brandCyan-400',
              text: 'text-brandCyan-300',
            },
            {
              label: 'Adaptable a tu materia',
              value: 'Flexible',
              width: 'w-[95%]',
              bar: 'from-brandGold-500 to-brandGold-300',
              text: 'text-brandGold-300',
            },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">{item.label}</span>
                <span className={`font-mono font-semibold ${item.text}`}>{item.value}</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-canvas ring-1 ring-[#1E2E5C]">
                <div className={`h-full rounded-full bg-gradient-to-r ${item.bar} ${item.width}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. PASE CULTURAL — Cultural Alliances Graphics                             */
/* -------------------------------------------------------------------------- */
interface CulturalPassGraphicsProps {
  partners: CulturalAlliancePartner[];
  isActive: boolean;
}

export function CulturalPassGraphics({ partners, isActive }: CulturalPassGraphicsProps) {
  return (
    <div
      aria-label="Resumen gráfico del Pase Cultural Docente"
      className="grid grid-cols-1 gap-4 lg:grid-cols-3"
    >
      {/* Ring: Active Cultural Alliances */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandGold-400">
          Red de alianzas
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Espacios culturales aliados</h2>

        <div className="mt-4 flex items-center gap-5">
          <div className="relative h-24 w-24 shrink-0">
            <svg
              viewBox="0 0 100 100"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`${partners.length} espacios culturales aliados`}
            >
              <circle cx="50" cy="50" r="36" fill="none" stroke="#16234B" strokeWidth="11" />
              <circle
                cx="50"
                cy="50"
                r="36"
                fill="none"
                stroke="#F7C948"
                strokeWidth="11"
                strokeDasharray="175 226"
                strokeLinecap="round"
              />
              <circle
                cx="50"
                cy="50"
                r="36"
                fill="none"
                stroke="#22D3EE"
                strokeWidth="11"
                strokeDasharray="45 226"
                strokeDashoffset="-178"
                strokeLinecap="round"
              />
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold leading-none text-brandGold-300">
                {partners.length}
              </span>
              <span className="mt-0.5 text-[10px] text-slate-400">aliados</span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <p className="text-slate-200">
              Estado:{' '}
              <strong className={isActive ? 'text-brandGold-300' : 'text-slate-400'}>
                {isActive ? 'Pase Activo' : 'Requiere credencial'}
              </strong>
            </p>
            <p className="text-slate-400">
              Validación directa en puerta mediante QR público sin integraciones previas.
            </p>
          </div>
        </div>
      </div>

      {/* Zero-integration QR flow */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandCyan-300">
          Validación en puerta
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Cero integraciones requeridas</h2>

        <div className="mt-3">
          <svg
            viewBox="0 0 320 104"
            className="h-24 w-full"
            role="img"
            aria-label="Flujo de validación cultural: QR en móvil, escaneo en puerta y verificación Stellar"
          >
            <path
              d="M 42 46 Q 160 14 278 46"
              fill="none"
              stroke="#F7C948"
              strokeOpacity="0.65"
              strokeWidth="3"
              strokeDasharray="5 4"
            />
            {[
              { cx: 42, code: 'QR', title: 'Mostrás QR', color: '#F7C948' },
              { cx: 160, code: '5s', title: 'Escaneo', color: '#22D3EE' },
              { cx: 278, code: 'OK', title: 'Acceso', color: '#34D399' },
            ].map((node) => (
              <g key={node.code}>
                <circle cx={node.cx} cy="46" r="15" fill="#0F1836" stroke={node.color} strokeWidth="2.5" />
                <text x={node.cx} y="50" textAnchor="middle" fill={node.color} fontSize="10" fontWeight="700">
                  {node.code}
                </text>
                <text x={node.cx} y="79" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600">
                  {node.title}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Bars */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-verify-400">
          Experiencia en sede
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Beneficios del Pase Cultural</h2>

        <div className="mt-4 space-y-3">
          {[
            {
              label: 'Tiempo de validación',
              value: '~5 seg',
              width: 'w-full',
              bar: 'from-brandGold-500 to-brandGold-300',
              text: 'text-brandGold-300',
            },
            {
              label: 'Desarrollo técnico para la sede',
              value: '0%',
              width: 'w-[8%]',
              bar: 'from-verify-500 to-verify-400',
              text: 'text-verify-400',
            },
            {
              label: 'Disponibilidad móvil',
              value: '100%',
              width: 'w-full',
              bar: 'from-cobalt-500 to-brandCyan-400',
              text: 'text-brandCyan-300',
            },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">{item.label}</span>
                <span className={`font-mono font-semibold ${item.text}`}>{item.value}</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-canvas ring-1 ring-[#1E2E5C]">
                <div className={`h-full rounded-full bg-gradient-to-r ${item.bar} ${item.width}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. PANEL ORGANIZADOR — Cohorts & Capacity Graphics                         */
/* -------------------------------------------------------------------------- */
interface OrganizerAnalyticsGraphicsProps {
  cohorts: OrganizerCohort[];
}

export function OrganizerAnalyticsGraphics({ cohorts }: OrganizerAnalyticsGraphicsProps) {
  const ia = cohorts.filter((c) => c.track === 'IA').length;
  const bc = cohorts.filter((c) => c.track === 'Blockchain y Tokenización').length;
  const ley = cohorts.filter((c) => c.track === 'Ley 7018 (EDI)').length;
  const total = Math.max(cohorts.length, 1);

  const totalEnrolled = cohorts.reduce((acc, c) => acc + c.enrolledEducators, 0);
  const totalCapacity = Math.max(
    cohorts.reduce((acc, c) => acc + c.capacity, 0),
    1
  );
  const occupancyPct = Math.min(Math.round((totalEnrolled / totalCapacity) * 100), 100);

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const iaLen = (ia / total) * circumference;
  const bcLen = (bc / total) * circumference;
  const leyLen = (ley / total) * circumference;

  return (
    <div
      aria-label="Resumen gráfico del Panel Organizador"
      className="grid grid-cols-1 gap-4 lg:grid-cols-3"
    >
      {/* Donut: Cohorts by Track */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandCyan-300">
          Distribución de cohortes
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Cohortes por trayecto</h2>

        <div className="mt-4 flex items-center gap-5">
          <div className="relative h-24 w-24 shrink-0">
            <svg
              viewBox="0 0 100 100"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`${cohorts.length} cohortes activas`}
            >
              <circle cx="50" cy="50" r={radius} fill="none" stroke="#16234B" strokeWidth="11" />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#22D3EE"
                strokeWidth="11"
                strokeDasharray={`${Math.max(iaLen - 2, 0)} ${circumference}`}
                strokeLinecap="round"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#2B7FFF"
                strokeWidth="11"
                strokeDasharray={`${Math.max(bcLen - 2, 0)} ${circumference}`}
                strokeDashoffset={-iaLen}
                strokeLinecap="round"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#F7C948"
                strokeWidth="11"
                strokeDasharray={`${Math.max(leyLen - 2, 0)} ${circumference}`}
                strokeDashoffset={-(iaLen + bcLen)}
                strokeLinecap="round"
              />
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold leading-none text-ink">{cohorts.length}</span>
              <span className="mt-0.5 text-[10px] text-slate-400">cohortes</span>
            </div>
          </div>

          <ul className="flex-1 space-y-2 text-xs">
            <li className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-brandCyan-400" />
                IA
              </span>
              <span className="font-mono font-semibold text-brandCyan-300">{ia}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-cobalt-500" />
                Blockchain
              </span>
              <span className="font-mono font-semibold text-cobalt-400">{bc}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-brandGold-400" />
                Ley 7018
              </span>
              <span className="font-mono font-semibold text-brandGold-300">{ley}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Organizer workflow */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandGold-400">
          Operación institucional
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Flujo del organizador</h2>

        <div className="mt-3">
          <svg
            viewBox="0 0 320 104"
            className="h-24 w-full"
            role="img"
            aria-label="Flujo organizador: Crear cohorte, compartir enlace y validar QR en puerta"
          >
            <line x1="42" y1="46" x2="278" y2="46" stroke="#F7C948" strokeOpacity="0.45" strokeWidth="3" />
            {[
              { cx: 42, code: '1', label: 'Crear', color: '#F7C948' },
              { cx: 160, code: '2', label: 'Enlace', color: '#22D3EE' },
              { cx: 278, code: '3', label: 'QR Puerta', color: '#34D399' },
            ].map((node) => (
              <g key={node.code}>
                <circle cx={node.cx} cy="46" r="14" fill="#0F1836" stroke={node.color} strokeWidth="2.5" />
                <text x={node.cx} y="50" textAnchor="middle" fill={node.color} fontSize="10" fontWeight="700">
                  {node.code}
                </text>
                <text x={node.cx} y="79" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600">
                  {node.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Occupancy & QR readiness bars */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-verify-400">
          Capacidad y control
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Métricas de convocatoria</h2>

        <div className="mt-4 space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">Ocupación de cupos</span>
              <span className="font-mono font-semibold text-brandCyan-300">
                {totalEnrolled}/{totalCapacity} ({occupancyPct}%)
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-canvas ring-1 ring-[#1E2E5C]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cobalt-500 to-brandCyan-400"
                style={{ width: `${Math.max(occupancyPct, 8)}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">Control QR en puerta</span>
              <span className="font-mono font-semibold text-verify-400">1 clic</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-canvas ring-1 ring-[#1E2E5C]">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-verify-500 to-verify-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. VERIFICAR — Public Live Verification Graphics                           */
/* -------------------------------------------------------------------------- */
interface VerificationNetworkGraphicsProps {
  hasLiveResult: boolean;
  isVerified: boolean;
}

export function VerificationNetworkGraphics({
  hasLiveResult,
  isVerified,
}: VerificationNetworkGraphicsProps) {
  return (
    <div
      aria-label="Resumen gráfico de verificación pública en Stellar"
      className="grid grid-cols-1 gap-4 lg:grid-cols-2"
    >
      {/* Live Stellar Horizon verification flow */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandCyan-300">
          Verificación en vivo
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Consulta directa a Stellar Horizon</h2>

        <div className="mt-3">
          <svg
            viewBox="0 0 360 100"
            className="h-24 w-full"
            role="img"
            aria-label="Flujo de consulta pública: QR o hash, consulta a Stellar Horizon y validación oficial"
          >
            <defs>
              <linearGradient id="mp-verify-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="50%" stopColor="#2B7FFF" />
                <stop offset="100%" stopColor="#34D399" />
              </linearGradient>
            </defs>
            <path
              d="M 46 44 Q 180 12 314 44"
              fill="none"
              stroke="url(#mp-verify-grad)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {[
              { cx: 46, code: 'QR', title: 'QR / Hash', color: '#22D3EE' },
              { cx: 180, code: 'RPC', title: 'Stellar Horizon', color: '#2B7FFF' },
              {
                cx: 314,
                code: hasLiveResult ? (isVerified ? 'OK' : '!') : '?',
                title: hasLiveResult ? (isVerified ? 'Auténtica' : 'Revisar') : 'Resultado',
                color: hasLiveResult && isVerified ? '#34D399' : '#F7C948',
              },
            ].map((node) => (
              <g key={node.title}>
                <circle cx={node.cx} cy="44" r="15" fill="#0F1836" stroke={node.color} strokeWidth="2.5" />
                <text x={node.cx} y="48" textAnchor="middle" fill={node.color} fontSize="10" fontWeight="700">
                  {node.code}
                </text>
                <text x={node.cx} y="78" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600">
                  {node.title}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Audit guarantees */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandGold-400">
          Auditoría abierta
        </p>
        <h2 className="mt-1 text-base font-bold text-ink">Transparencia para instituciones</h2>

        <div className="mt-4 space-y-3">
          {[
            {
              label: 'Consulta pública sin iniciar sesión',
              value: '100%',
              width: 'w-full',
              bar: 'from-cobalt-500 to-brandCyan-400',
              text: 'text-brandCyan-300',
            },
            {
              label: 'Registro inmutable en Stellar Testnet',
              value: 'On-chain',
              width: 'w-full',
              bar: 'from-brandGold-500 to-brandGold-300',
              text: 'text-brandGold-300',
            },
            {
              label: 'Dependencia de PDFs locales',
              value: '0%',
              width: 'w-[8%]',
              bar: 'from-verify-500 to-verify-400',
              text: 'text-verify-400',
            },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">{item.label}</span>
                <span className={`font-mono font-semibold ${item.text}`}>{item.value}</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-canvas ring-1 ring-[#1E2E5C]">
                <div className={`h-full rounded-full bg-gradient-to-r ${item.bar} ${item.width}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
