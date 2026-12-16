export const ALLOWED_PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_RAW_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PHOTO_DATA_URL_LENGTH = 350_000;
export const TARGET_AVATAR_SIZE_PX = 256;

const SAFE_PHOTO_DATA_URL_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export function isAllowedPhotoMimeType(mimeType: string): boolean {
  return (ALLOWED_PHOTO_MIME_TYPES as readonly string[]).includes(mimeType.toLowerCase());
}

export function validateEducatorPhotoFile(file: Pick<File, 'type' | 'size'>): string | null {
  if (!file.type || !isAllowedPhotoMimeType(file.type)) {
    return 'Formato no admitido. Usá una foto JPG, PNG o WebP.';
  }
  if (file.size <= 0) {
    return 'El archivo de imagen está vacío.';
  }
  if (file.size > MAX_RAW_PHOTO_BYTES) {
    return 'La foto supera el límite de 5 MB. Elegí una imagen más liviana.';
  }
  return null;
}

/**
 * Strictly allows only raster base64 data URLs (JPEG/PNG/WebP) with bounded size.
 * Rejects SVG, external URLs, or script schemes (OWASP A03).
 */
export function isSafeEducatorPhotoDataUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (value.length === 0 || value.length > MAX_PHOTO_DATA_URL_LENGTH) return false;
  return SAFE_PHOTO_DATA_URL_RE.test(value);
}

export function getEducatorInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'MP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Validates, center-crops to square, and resizes the educator's portrait to 256x256 JPEG
 * entirely in the browser so it stays lightweight for credential display and local persistence.
 */
export async function processEducatorPhotoFile(file: File): Promise<string> {
  const validationError = validateEducatorPhotoFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('No se pudo leer la imagen seleccionada.'));
      }
    };
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
    image.src = rawDataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = TARGET_AVATAR_SIZE_PX;
  canvas.height = TARGET_AVATAR_SIZE_PX;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Tu navegador no permite procesar la imagen.');
  }

  const side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const sx = Math.max(0, ((img.naturalWidth || img.width) - side) / 2);
  const sy = Math.max(0, ((img.naturalHeight || img.height) - side) / 2);

  ctx.drawImage(img, sx, sy, side, side, 0, 0, TARGET_AVATAR_SIZE_PX, TARGET_AVATAR_SIZE_PX);

  const compressed = canvas.toDataURL('image/jpeg', 0.85);
  if (!isSafeEducatorPhotoDataUrl(compressed)) {
    throw new Error('No se pudo generar la vista previa de la foto.');
  }

  return compressed;
}
