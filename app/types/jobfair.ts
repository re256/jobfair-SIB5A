export type UserRole = 'worker' | 'hrd';

export type WorkerTab = 'home' | 'applications' | 'profile';
export type HrdTab = 'jobs' | 'profile';

export type WorkType = 'Remote' | 'Hybrid' | 'Onsite';
export type JobStatus = 'Dibuka' | 'Ditutup';
export type ApplicationStatus = 'Menunggu' | 'Shortlist' | 'Diterima' | 'Ditolak';
export type BadgeStatus = ApplicationStatus | JobStatus;

export type DocumentAssetType = 'PDF' | 'Gambar' | 'ZIP' | 'Link';

export interface CompanyDocument {
  id: string;
  name: string;
  type: DocumentAssetType | string;
  url: string;
}

export interface Company {
  id: string;
  name: string;
  email: string;
  industry: string;
  address: string;
  phone: string;
  website: string;
  description: string;
  avatarUrl?: string;
  documents: CompanyDocument[];
}

export interface Job {
  id: string;
  companyId: string;
  title: string;
  description: string;
  salaryMin: number;
  salaryMax: number;
  workType: WorkType;
  expiryDays: number;
  status: JobStatus;
  createdAt: string;
}

export interface WorkerDocuments {
  cv: string;
  ijazah: string;
  portfolio: string;
}

export interface WorkerProfile {
  id: string;
  name: string;
  birthPlaceDate: string;
  address: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  documents: WorkerDocuments;
  documentUrls?: Partial<Record<keyof WorkerDocuments, string>>;
  extraDocuments?: CompanyDocument[];
}

export interface ChatMessage {
  id: string;
  sender: UserRole;
  text: string;
  time: string;
}

export interface Application {
  id: string;
  jobId: string;
  applicantId: string;
  queueNumber: number;
  status: ApplicationStatus;
  isShortlisted: boolean;
  rejectionReason: string;
  appliedAt: string;
  hrdHasMessaged: boolean;
  messages: ChatMessage[];
}

export type VideoCallStatus = 'idle' | 'ringing' | 'active';
export type VideoCallParticipant = 'hrd' | 'worker';

export interface VideoCallState {
  status: VideoCallStatus;
  applicationId: string | null;
  applicantName: string;
  companyName: string;
  jobTitle: string;
  queueNumber: number;
  pinnedForAll: VideoCallParticipant | null;
  pinBroadcastVersion: number;
}

export type ToastType = 'success' | 'warning' | 'info';

export interface ToastState {
  message: string;
  type: ToastType;
}
