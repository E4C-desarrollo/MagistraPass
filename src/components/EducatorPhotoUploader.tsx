import { useRef, useState, type ChangeEvent } from 'react';
import { Camera, Trash2, Upload } from 'lucide-react';
import {
  getEducatorInitials,
  isSafeEducatorPhotoDataUrl,
  processEducatorPhotoFile,
} from '../services/educatorPhoto';

interface EducatorPhotoUploaderProps {
  educatorName: string;
  photoUrl?: string | null;
  onChange: (nextPhotoUrl: string | null) => void;
  compact?: boolean;
}

export function EducatorPhotoUploader({
  educatorName,
  photoUrl,
  onChange,
  compact = false,
}: EducatorPhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const safePhoto = isSafeEducatorPhotoDataUrl(photoUrl) ? photoUrl : null;
  const initials = getEducatorInitials(educatorName);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset input so selecting the same file again still triggers onChange
    event.target.value = '';
    if (!file) return;

    setError(null);
    setProcessing(true);
    try {
      const processed = await processEducatorPhotoFile(file);
      onChange(processed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar la foto.');
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className={compact ? 'space-y-2' : 'rounded-xl border border-slate-800 bg-canvas/70 p-4'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-slate-700/80 bg-surfaceAlt shadow-inner">
            {safePhoto ? (
              <img
                src={safePhoto}
                alt={`Foto docente de ${educatorName}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-blue-500/15 font-serif text-lg font-semibold text-blue-200">
                {initials}
              </div>
            )}
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-100">
              {safePhoto ? 'Foto docente cargada' : 'Foto para tu credencial (opcional)'}
            </p>
            <p className="text-xs text-slate-400">
              Se muestra en tu Credencial y Pase Cultural · JPG, PNG o WebP (máx. 5 MB)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
            aria-label="Seleccionar foto docente para la credencial"
          />

          <button
            type="button"
            disabled={processing}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-surfaceAlt px-3 py-1.5 text-xs font-semibold text-slate-100 transition hover:bg-slate-800 disabled:opacity-60"
          >
            {safePhoto ? <Camera className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
            {processing ? 'Procesando…' : safePhoto ? 'Cambiar foto' : 'Subir foto'}
          </button>

          {safePhoto && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                onChange(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-canvas px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:border-rose-500/30 hover:text-rose-300"
              title="Quitar foto"
              aria-label="Quitar foto"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Quitar
            </button>
          )}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-2.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
        >
          {error}
        </p>
      )}
    </div>
  );
}
