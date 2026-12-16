import type {
  CheckoutReceipt,
  Course,
  CulturalPassSummary,
  StellarCredential,
} from '../types/magistrapass';

const STELLAR_PUBLIC_KEY_RE = /^G[A-Z2-7]{55}$/;
const STELLAR_SECRET_SEED_RE = /^S[A-Z2-7]{55}$/;

const FORBIDDEN_SECRET_KEYS = new Set([
  'privatekey',
  'private_key',
  'secret',
  'secretkey',
  'secret_key',
  'secretseed',
  'secret_seed',
  'mnemonic',
  'seedphrase',
  'seed_phrase',
]);

const FORBIDDEN_STUDENT_KEYS = new Set([
  'student',
  'students',
  'studentid',
  'student_id',
  'studentname',
  'student_name',
  'studentpii',
  'student_pii',
  'minor',
  'minors',
  'minorid',
  'minor_id',
]);

export interface CourseProgressEvaluation {
  coursePurchased: boolean;
  completedCount: number;
  totalModules: number;
  allModulesCompleted: boolean;
  canClaimCredential: boolean;
  toolkitUnlocked: boolean;
}

export function isValidStellarPublicKey(address: string): boolean {
  return STELLAR_PUBLIC_KEY_RE.test(address);
}

export function isStellarSecretSeed(value: string): boolean {
  return STELLAR_SECRET_SEED_RE.test(value);
}

export function toggleCourseModuleCompletion(
  completedModuleIds: readonly string[],
  moduleId: string
): string[] {
  return completedModuleIds.includes(moduleId)
    ? completedModuleIds.filter((id) => id !== moduleId)
    : [...completedModuleIds, moduleId];
}

export function evaluateCourseProgress(params: {
  course: Course;
  receipt: CheckoutReceipt | null;
  completedModuleIds: readonly string[];
  credential: StellarCredential | null;
}): CourseProgressEvaluation {
  const { course, receipt, completedModuleIds, credential } = params;
  const coursePurchased = receipt?.courseId === course.id;
  const completedCount = course.modules.filter((m) => completedModuleIds.includes(m.id)).length;
  const totalModules = course.modules.length;
  const allModulesCompleted = coursePurchased && totalModules > 0 && completedCount === totalModules;
  const toolkitUnlocked = Boolean(
    credential &&
      credential.courseId === course.id &&
      credential.status === 'verified-on-chain' &&
      isValidStellarPublicKey(credential.stellarPublicKey)
  );

  return {
    coursePurchased,
    completedCount,
    totalModules,
    allModulesCompleted,
    canClaimCredential: allModulesCompleted && !toolkitUnlocked,
    toolkitUnlocked,
  };
}

/**
 * Recursively inspects a serialized state payload to guarantee zero private keys,
 * secret seeds, mnemonics, or student/minor profile keys are present.
 */
export function hasForbiddenStateContent(payload: unknown): boolean {
  if (typeof payload === 'string') {
    return isStellarSecretSeed(payload.trim());
  }
  if (!payload || typeof payload !== 'object') {
    return false;
  }
  if (Array.isArray(payload)) {
    return payload.some((item) => hasForbiddenStateContent(item));
  }
  for (const [key, value] of Object.entries(payload)) {
    const normalizedKey = key.toLowerCase();
    if (FORBIDDEN_SECRET_KEYS.has(normalizedKey) || FORBIDDEN_STUDENT_KEYS.has(normalizedKey)) {
      return true;
    }
    if (hasForbiddenStateContent(value)) {
      return true;
    }
  }
  return false;
}

/**
 * Derives the Educator Cultural Pass (zero-integration QR verification for cultural alliances
 * such as Casa de la Cultura) strictly from a verified on-chain Stellar credential.
 */
export function buildCulturalPass(
  credential: StellarCredential | null,
  origin = 'https://magistrapass.vercel.app'
): CulturalPassSummary | null {
  if (
    !credential ||
    credential.status !== 'verified-on-chain' ||
    !isValidStellarPublicKey(credential.stellarPublicKey)
  ) {
    return null;
  }

  const normalizedOrigin = origin.replace(/\/+$/, '');
  const verificationUrl = `${normalizedOrigin}/?tx=${credential.transactionHash}&pass=cultural`;

  return {
    passCode: `CULT-${credential.verificationCode}`,
    eligible: true,
    educatorName: credential.educatorName,
    educatorSpecialty: credential.educatorSpecialty,
    ...(credential.educatorPhotoUrl ? { educatorPhotoUrl: credential.educatorPhotoUrl } : {}),
    stellarPublicKey: credential.stellarPublicKey,
    credentialTitle: credential.credentialTitle,
    transactionHash: credential.transactionHash,
    verificationUrl,
    network: credential.network,
    issuedAt: credential.issuedAt,
  };
}
