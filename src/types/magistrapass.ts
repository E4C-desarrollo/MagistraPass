export type AppRoute =
  | 'marketplace'
  | 'course'
  | 'credential'
  | 'toolkit'
  | 'cultural-pass'
  | 'verify'
  | 'organizer';

export type UserRole = 'organizador' | 'asistente';

export interface EducatorSession {
  educatorId: string;
  fullName: string;
  email: string;
  institution: string;
  specialty: string;
  /** Role chosen once during first-time Pollar onboarding ('organizador' | 'asistente'). */
  role?: UserRole;
  /** Public Stellar account (G...) managed exclusively by Pollar. Never store secret seeds. */
  stellarPublicKey: string;
  authProvider: 'pollar-google' | 'pollar-email';
  mode: 'live-pollar' | 'testnet-demo';
}

export interface CourseModule {
  id: string;
  title: string;
  durationMinutes: number;
  summary: string;
  classroomApplication: string;
  deliverablePrompt: string;
}

export type CourseTrack = 'IA' | 'Blockchain y Tokenización' | 'Ley 7018 (EDI)';

export type CourseModality = 'presencial' | 'virtual';

export interface Course {
  id: string;
  track: CourseTrack;
  modality: CourseModality;
  venueLabel: string;
  title: string;
  subtitle: string;
  instructor: string;
  durationHours: number;
  priceArs: number;
  level: 'Inicial' | 'Intermedio' | 'Avanzado' | 'Integral';
  studyPackItems: string[];
  credentialTitle: string;
  modules: CourseModule[];
}

export interface InPersonCheckInTicket {
  ticketId: string;
  nonce: string;
  courseId: string;
  courseTitle: string;
  venueLabel: string;
  educatorName: string;
  stellarPublicKey: string;
  receiptId: string;
  paymentTxHash: string;
  issuedAt: string;
  status: 'active' | 'used';
  usedAt?: string;
  checkInUrl: string;
}

export interface CheckoutReceipt {
  receiptId: string;
  courseId: string;
  amountArs: number;
  amountUsdc: number;
  exchangeRateArsPerUsd: number;
  rateSource: string;
  stellarPublicKey: string;
  paymentTxHash: string;
  paidAt: string;
  provider: 'Pollar Checkout (Stellar)';
  checkInTicket?: InPersonCheckInTicket;
}

export interface StellarCredential {
  verificationCode: string;
  courseId: string;
  courseTitle: string;
  credentialTitle: string;
  educatorName: string;
  educatorSpecialty: string;
  educatorPhotoUrl?: string;
  stellarPublicKey: string;
  issuerPublicKey?: string;
  credentialDigest?: string;
  ledger?: number;
  network: 'Stellar Testnet' | 'Stellar Mainnet';
  transactionHash: string;
  assetCode: string;
  issuedAt: string;
  explorerUrl: string;
  verificationUrl: string;
  status: 'verified-on-chain' | 'revoked-on-chain';
  onChainMode: 'live-testnet' | 'local-preview';
}

export interface SorobanPreparedRevocation {
  contractId: string;
  courseSymbol: string;
  educatorPublicKey: string;
  network: 'Stellar Testnet' | 'Stellar Mainnet';
  networkPassphrase: string;
  unsignedXdr: string;
}

export interface SorobanRevocationResult {
  transactionHash: string;
  status: 'SUCCESS' | 'PENDING';
  ledger?: number;
  network: 'Stellar Testnet' | 'Stellar Mainnet';
  explorerUrl: string;
}

export type SorobanLifecycleMethod =
  | 'renew_credential_pass'
  | 'rehabilitate_credential'
  | 'transfer_credential_issuer'
  | 'attest_course_completion';

/** Wallet/Pollar transaction signer callback — never accepts or stores raw private keys. */
export type SorobanWalletSigner = (
  unsignedXdr: string,
  networkPassphrase: string
) => Promise<string>;

export interface SorobanPreparedInvocation {
  method: SorobanLifecycleMethod;
  contractId: string;
  signerPublicKey: string;
  network: 'Stellar Testnet' | 'Stellar Mainnet';
  networkPassphrase: string;
  unsignedXdr: string;
  courseSymbol?: string;
  educatorPublicKey?: string;
  newIssuerPublicKey?: string;
  evidenceHash?: string;
}

export interface SorobanInvocationResult {
  method: SorobanLifecycleMethod;
  transactionHash: string;
  status: 'SUCCESS' | 'PENDING';
  ledger?: number;
  network: 'Stellar Testnet' | 'Stellar Mainnet';
  explorerUrl: string;
}

export interface RenewCredentialPassParams {
  educatorPublicKey: string;
  courseId: string;
  contractId?: string;
}

export interface RehabilitateCredentialParams {
  authorityPublicKey: string;
  educatorPublicKey: string;
  courseId: string;
  contractId?: string;
}

export interface TransferCredentialIssuerParams {
  currentIssuerPublicKey: string;
  newIssuerPublicKey: string;
  contractId?: string;
}

export interface AttestCourseCompletionParams {
  issuerPublicKey: string;
  educatorPublicKey: string;
  courseId: string;
  /** Non-PII 64-char hex SHA-256 evidence digest (never all zeros). */
  evidenceHash: string;
  contractId?: string;
}

export interface LiveStellarVerification {
  verified: boolean;
  transactionHash: string;
  ledger: number;
  createdAt: string;
  memo: string;
  issuerPublicKey: string;
  educatorWallet: string | null;
  credentialDigestHex: string | null;
  network: 'Stellar Testnet' | 'Stellar Mainnet';
  explorerUrl: string;
}

export interface ToolkitResource {
  id: string;
  category: 'Rúbrica' | 'Plantilla de Clase' | 'Workflow de IA';
  title: string;
  description: string;
  estimatedTimeSaved: string;
  content: string;
}

export interface CulturalAlliancePartner {
  id: string;
  name: string;
  category: 'Centro Cultural' | 'Museo' | 'Biblioteca y Auditorio';
  city: string;
  benefit: string;
  verificationMode: 'QR sin integración (Stellar Horizon)';
}

export interface CulturalPassSummary {
  passCode: string;
  eligible: boolean;
  educatorName: string;
  educatorSpecialty: string;
  educatorPhotoUrl?: string;
  stellarPublicKey: string;
  credentialTitle: string;
  transactionHash: string;
  verificationUrl: string;
  network: 'Stellar Testnet' | 'Stellar Mainnet';
  issuedAt: string;
}

export interface AIWorkflowContext {
  route: AppRoute;
  educatorConnected: boolean;
  educatorName: string | null;
  stellarPublicKey: string | null;
  activeCourseTitle: string;
  coursePurchased: boolean;
  completedModulesCount: number;
  totalModulesCount: number;
  credentialIssued: boolean;
  toolkitUnlocked: boolean;
}

export interface OrganizerCohort {
  id: string;
  title: string;
  track: CourseTrack;
  dateLabel: string;
  location: string;
  capacity: number;
  enrolledEducators: number;
  createdBy: string;
}

export interface AIMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  timestamp: string;
  suggestedAction?: {
    label: string;
    targetRoute: AppRoute;
  };
}
