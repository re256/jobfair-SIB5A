import type {
  Application,
  Company,
  Job,
  WorkerProfile,
} from '@/app/types/jobfair';

// ============================================================================
// HELPER FUNCTIONS & CONSTANTS
// ============================================================================

export const FREE_EMAIL_DOMAINS: string[] = [
  'gmail.com',
  'yahoo.com',
  'yahoo.co.id',
  'hotmail.com',
  'outlook.com',
];

export const isVerifiedCompanyEmail = (email?: string | null): boolean => {
  if (!email || !email.includes('@')) return false;
  const domain = email.split('@')[1]?.toLowerCase().trim();
  return Boolean(domain && domain.includes('.') && !FREE_EMAIL_DOMAINS.includes(domain));
};

export const formatRupiah = (num?: number | null): string => {
  if (num === undefined || num === null || Number.isNaN(num)) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const triggerFileDownload = (fileName: string, url?: string): void => {
  if (typeof window === 'undefined' || !fileName) return;

  const link = document.createElement('a');
  let objectUrlToRevoke: string | null = null;

  if (url && url !== '#') {
    link.href = url;
  } else {
    const blob = new Blob([`Dokumen terlampir: ${fileName}\nDiunduh dari JOBFAIR.`], {
      type: 'application/octet-stream',
    });
    objectUrlToRevoke = URL.createObjectURL(blob);
    link.href = objectUrlToRevoke;
  }

  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  if (objectUrlToRevoke) {
    setTimeout(() => URL.revokeObjectURL(objectUrlToRevoke), 1000);
  }
};

export const REJECTION_TEMPLATES: string[] = [
  'Kualifikasi belum sesuai dengan kebutuhan posisi saat ini',
  'Pengalaman kerja belum mencukupi untuk level yang dicari',
  'Kuota kandidat untuk posisi ini sudah terpenuhi',
  'Ekspektasi gaji belum sesuai dengan anggaran perusahaan',
  'Hasil evaluasi portofolio/CV belum memenuhi kriteria teknis',
];

// ============================================================================
// INITIAL EMPTY STATE (NO DUMMY DATA ON FIRST LOAD)
// ============================================================================

export const INITIAL_HRD_COMPANY: Company = {
  id: 'comp-1',
  name: '',
  email: '',
  industry: '',
  address: '',
  phone: '',
  website: '',
  description: '',
  documents: [],
};

export const OTHER_COMPANIES: Company[] = [];

export const INITIAL_JOBS: Job[] = [];

export const INITIAL_WORKER_PROFILE: WorkerProfile = {
  id: 'worker-1',
  name: '',
  birthPlaceDate: '',
  address: '',
  email: '',
  phone: '',
  documents: {
    cv: '',
    ijazah: '',
    portfolio: '',
  },
  documentUrls: {},
};

export const OTHER_APPLICANTS: WorkerProfile[] = [];

export const INITIAL_APPLICATIONS: Application[] = [];
