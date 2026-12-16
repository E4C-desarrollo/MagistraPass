import { useState, type FormEvent } from 'react';
import { Briefcase, GraduationCap, ShieldCheck, Wallet } from 'lucide-react';
import { shortenStellarAddress } from '../services/pollar';
import type { UserRole } from '../types/magistrapass';

interface PollarRoleOnboardingModalProps {
  open: boolean;
  stellarPublicKey: string;
  initialName?: string;
  onComplete: (params: { role: UserRole; fullName: string }) => void;
}

const ROLE_OPTIONS: Array<{
  id: UserRole;
  title: string;
  description: string;
  icon: typeof GraduationCap;
}> = [
  {
    id: 'asistente',
    title: 'Asistente',
    description: 'Cursá formaciones, recibí tu credencial QR y desbloqueá tu Toolkit de aula.',
    icon: GraduationCap,
  },
  {
    id: 'organizador',
    title: 'Organizador',
    description: 'Coordiná formaciones, validá credenciales QR en puerta y gestioná cohortes.',
    icon: Briefcase,
  },
];

export function PollarRoleOnboardingModal({
  open,
  stellarPublicKey,
  initialName = '',
  onComplete,
}: PollarRoleOnboardingModalProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [fullName, setFullName] = useState(
    initialName && initialName !== 'Docente Verificado (Pollar)' ? initialName : ''
  );

  if (!open) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedRole) return;
    onComplete({
      role: selectedRole,
      fullName:
        fullName.trim() ||
        (selectedRole === 'organizador' ? 'Organizador Pollar' : 'Docente Asistente'),
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pollar-role-onboarding-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-700/80 bg-surface p-6 shadow-2xl">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-verify-400 ring-1 ring-emerald-400/25">
          <Wallet className="h-3.5 w-3.5" />
          Primera vez en Pollar · {shortenStellarAddress(stellarPublicKey)}
        </div>

        <h2
          id="pollar-role-onboarding-title"
          className="mt-3 font-serif text-2xl font-medium text-slate-50"
        >
          ¿Cómo vas a usar MagistraPass?
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Elegí tu perfil por única vez para adaptar tu experiencia desde el inicio.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Elegir perfil">
            {ROLE_OPTIONS.map(({ id, title, description, icon: Icon }) => {
              const active = selectedRole === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSelectedRole(id)}
                  className={`flex flex-col items-start rounded-xl border p-4 text-left transition ${
                    active
                      ? 'border-cobalt-500 bg-blue-500/15 ring-2 ring-blue-500/30'
                      : 'border-slate-800 bg-canvas/70 hover:border-slate-700 hover:bg-surfaceAlt/60'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      active
                        ? 'bg-cobalt-600 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="mt-3 text-sm font-semibold text-slate-100">{title}</span>
                  <span className="mt-1 text-xs leading-relaxed text-slate-400">{description}</span>
                </button>
              );
            })}
          </div>

          <div>
            <label htmlFor="onboarding-fullname" className="block text-xs font-medium text-slate-300">
              Nombre y apellido (para tu credencial)
            </label>
            <input
              id="onboarding-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Ej. Prof. Laura Fernández"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-canvas px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cobalt-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          <button
            type="submit"
            disabled={!selectedRole}
            className="w-full rounded-xl bg-cobalt-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cobalt-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {selectedRole
              ? `Continuar como ${selectedRole === 'organizador' ? 'Organizador' : 'Asistente'}`
              : 'Elegí Organizador o Asistente para continuar'}
          </button>

          <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-verify-400" />
            Tu elección se guarda vinculada a tu cuenta Pollar y no se vuelve a pedir.
          </p>
        </form>
      </div>
    </div>
  );
}
