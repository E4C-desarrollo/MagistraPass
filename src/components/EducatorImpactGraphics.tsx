import type { Course } from '../types/magistrapass';

interface EducatorImpactGraphicsProps {
  courses: Course[];
}

export function EducatorImpactGraphics({ courses }: EducatorImpactGraphicsProps) {
  const iaCount = courses.filter((c) => c.track === 'IA').length;
  const blockchainCount = courses.filter((c) => c.track === 'Blockchain y Tokenización').length;
  const leyCount = courses.filter((c) => c.track === 'Ley 7018 (EDI)').length;
  const total = Math.max(courses.length, 1);

  // SVG donut geometry (radius = 38, circumference ≈ 238.76)
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const iaLen = (iaCount / total) * circumference;
  const blockchainLen = (blockchainCount / total) * circumference;
  const leyLen = (leyCount / total) * circumference;

  return (
    <section
      aria-label="Resumen visual de MagistraPass"
      className="grid grid-cols-1 gap-4 lg:grid-cols-3"
    >
      {/* Graphic 1: Donut chart of training tracks */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-brandCyan-400/10 blur-2xl"
          aria-hidden="true"
        />
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandCyan-300/90">
          Oferta formativa
        </p>
        <h3 className="mt-1 text-base font-bold text-ink">Trayectos docentes activos</h3>

        <div className="mt-4 flex items-center gap-5">
          <div className="relative h-24 w-24 shrink-0">
            <svg
              viewBox="0 0 100 100"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`Distribución de ${courses.length} cursos: ${iaCount} de IA, ${blockchainCount} de Blockchain y ${leyCount} de Ley 7018`}
            >
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#16234B"
                strokeWidth="12"
              />
              {/* IA segment (Electric Cyan) */}
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#22D3EE"
                strokeWidth="12"
                strokeDasharray={`${Math.max(iaLen - 2, 0)} ${circumference}`}
                strokeDashoffset="0"
                strokeLinecap="round"
              />
              {/* Blockchain segment (Royal Cobalt) */}
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#2B7FFF"
                strokeWidth="12"
                strokeDasharray={`${Math.max(blockchainLen - 2, 0)} ${circumference}`}
                strokeDashoffset={-iaLen}
                strokeLinecap="round"
              />
              {/* Ley 7018 segment (Stellar Gold) */}
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="#F7C948"
                strokeWidth="12"
                strokeDasharray={`${Math.max(leyLen - 2, 0)} ${circumference}`}
                strokeDashoffset={-(iaLen + blockchainLen)}
                strokeLinecap="round"
              />
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold leading-none text-ink">{courses.length}</span>
              <span className="mt-0.5 text-[10px] font-medium text-slate-400">cursos</span>
            </div>
          </div>

          <ul className="flex-1 space-y-2 text-xs">
            <li className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-brandCyan-400" />
                Inteligencia Artificial
              </span>
              <span className="font-mono font-semibold text-brandCyan-300">{iaCount}</span>
            </li>
            <li className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-cobalt-500" />
                Blockchain y Web3
              </span>
              <span className="font-mono font-semibold text-cobalt-400">{blockchainCount}</span>
            </li>
            <li className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-slate-200">
                <span className="h-2.5 w-2.5 rounded-full bg-brandGold-400" />
                Ley 7018 (EDI)
              </span>
              <span className="font-mono font-semibold text-brandGold-300">{leyCount}</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Graphic 2: On-chain ecosystem flow diagram */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <div
          className="pointer-events-none absolute -bottom-10 -right-10 h-28 w-28 rounded-full bg-brandGold-400/10 blur-2xl"
          aria-hidden="true"
        />
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brandGold-400">
          Ecosistema conectado
        </p>
        <h3 className="mt-1 text-base font-bold text-ink">De la cursada al aula en 4 nodos</h3>

        <div className="mt-3">
          <svg
            viewBox="0 0 320 112"
            className="h-28 w-full"
            role="img"
            aria-label="Flujo conectado: Pollar, Curso + IA, Credencial Stellar y Toolkit más Pase Cultural"
          >
            <defs>
              <linearGradient id="mp-flow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="50%" stopColor="#2B7FFF" />
                <stop offset="100%" stopColor="#F7C948" />
              </linearGradient>
            </defs>

            {/* Curved glowing path */}
            <path
              d="M 34 46 C 85 18, 125 74, 162 46 C 200 18, 240 74, 286 46"
              fill="none"
              stroke="url(#mp-flow-grad)"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Node 1 */}
            <circle cx="34" cy="46" r="14" fill="#0F1836" stroke="#22D3EE" strokeWidth="2.5" />
            <text x="34" y="50" textAnchor="middle" fill="#67E8F9" fontSize="11" fontWeight="700">
              1
            </text>
            <text x="34" y="78" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600">
              Pollar
            </text>
            <text x="34" y="92" textAnchor="middle" fill="#94A3B8" fontSize="8.5">
              Acceso
            </text>

            {/* Node 2 */}
            <circle cx="118" cy="54" r="14" fill="#0F1836" stroke="#2B7FFF" strokeWidth="2.5" />
            <text x="118" y="58" textAnchor="middle" fill="#93C5FD" fontSize="11" fontWeight="700">
              2
            </text>
            <text x="118" y="86" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600">
              Curso + IA
            </text>
            <text x="118" y="100" textAnchor="middle" fill="#94A3B8" fontSize="8.5">
              Práctica
            </text>

            {/* Node 3 */}
            <circle cx="202" cy="40" r="14" fill="#0F1836" stroke="#34D399" strokeWidth="2.5" />
            <text x="202" y="44" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="700">
              3
            </text>
            <text x="202" y="72" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600">
              Stellar
            </text>
            <text x="202" y="86" textAnchor="middle" fill="#94A3B8" fontSize="8.5">
              Credencial QR
            </text>

            {/* Node 4 */}
            <circle cx="286" cy="46" r="14" fill="#0F1836" stroke="#F7C948" strokeWidth="2.5" />
            <text x="286" y="50" textAnchor="middle" fill="#FDE073" fontSize="11" fontWeight="700">
              4
            </text>
            <text x="286" y="78" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600">
              Toolkit
            </text>
            <text x="286" y="92" textAnchor="middle" fill="#94A3B8" fontSize="8.5">
              + Cultural
            </text>
          </svg>
        </div>
      </div>

      {/* Graphic 3: Visual metric bars */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1E2E5C]/90 bg-gradient-to-br from-surface to-[#0B142E] p-5 shadow-lg shadow-black/25">
        <div
          className="pointer-events-none absolute -left-10 -bottom-10 h-28 w-28 rounded-full bg-cobalt-500/15 blur-2xl"
          aria-hidden="true"
        />
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-verify-400">
          Ventaja verificable
        </p>
        <h3 className="mt-1 text-base font-bold text-ink">Impacto directo para el docente</h3>

        <div className="mt-4 space-y-3">
          {[
            {
              label: 'Verificación pública por QR',
              value: '100%',
              width: 'w-full',
              barClass: 'from-cobalt-500 to-brandCyan-400',
              textClass: 'text-brandCyan-300',
            },
            {
              label: 'Recursos listos para el aula',
              value: 'Inmediato',
              width: 'w-[92%]',
              barClass: 'from-brandGold-500 to-brandGold-300',
              textClass: 'text-brandGold-300',
            },
            {
              label: 'Claves privadas en navegador/DB',
              value: '0%',
              width: 'w-[8%]',
              barClass: 'from-verify-500 to-verify-400',
              textClass: 'text-verify-400',
            },
          ].map((metric) => (
            <div key={metric.label}>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">{metric.label}</span>
                <span className={`font-mono font-semibold ${metric.textClass}`}>
                  {metric.value}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-canvas/90 ring-1 ring-[#1E2E5C]">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${metric.barClass} ${metric.width}`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
