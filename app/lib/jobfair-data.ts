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
// INITIAL REALISTIC INDONESIAN DUMMY DATA
// ============================================================================

export const INITIAL_HRD_COMPANY: Company = {
  id: 'comp-1',
  name: 'PT Nusantara Digital Kreatif',
  email: 'hrd@nusantaradigital.co.id',
  industry: 'Teknologi Informasi & SaaS',
  address: 'Jl. Jend. Sudirman Kav. 52-53, SCBD, Jakarta Selatan',
  phone: '021-5150-8899',
  website: 'https://nusantaradigital.co.id',
  description:
    'Perusahaan teknologi B2B yang membangun ekosistem ERP dan analitik berbasis cloud untuk UMKM dan korporasi di Asia Tenggara.',
  documents: [],
};

export const OTHER_COMPANIES: Company[] = [
  {
    id: 'comp-2',
    name: 'PT Karya FinTech Mandiri',
    email: 'talent@karyafintech.id',
    industry: 'Financial Technology',
    address: 'Menara Karya Lt. 18, Kuningan, Jakarta Selatan',
    phone: '021-5794-2211',
    website: 'https://karyafintech.id',
    description:
      'Platform pembayaran digital dan manajemen kas modern untuk bisnis ritel di seluruh Indonesia.',
    documents: [{ id: 'doc-c3', name: 'Deck Karir FinTech.pdf', type: 'PDF', url: '#' }],
  },
  {
    id: 'comp-3',
    name: 'Kopi Senja Nusantara',
    email: 'rekrutmen.kopisenja@gmail.com', // Contoh unverified (gmail)
    industry: 'Food & Beverage / Hospitality',
    address: 'Jl. Riau No. 45, Bandung, Jawa Barat',
    phone: '022-4231-900',
    website: 'https://kopisenja.id',
    description: 'Jaringan kedai kopi spesialti lokal dengan 25+ cabang di Jawa dan Bali.',
    documents: [],
  },
];

export const INITIAL_JOBS: Job[] = [
  {
    id: 'job-1',
    companyId: 'comp-1',
    title: 'Frontend Developer (React & Tailwind)',
    description:
      'Membangun antarmuka aplikasi web SaaS yang cepat, responsif, dan aksesibel bersama tim produk dan UI/UX.',
    salaryMin: 10000000,
    salaryMax: 15000000,
    workType: 'Hybrid',
    expiryDays: 14,
    status: 'Dibuka',
    createdAt: '2 hari lalu',
  },
  {
    id: 'job-2',
    companyId: 'comp-1',
    title: 'UI/UX Designer (Product)',
    description:
      'Merancang alur pengguna, wireframe, dan design system untuk platform web & mobile kami dengan pendekatan riset pengguna.',
    salaryMin: 9000000,
    salaryMax: 13500000,
    workType: 'Remote',
    expiryDays: 7,
    status: 'Dibuka',
    createdAt: '4 hari lalu',
  },
  {
    id: 'job-3',
    companyId: 'comp-2',
    title: 'Data Analyst (SQL & Python)',
    description:
      'Menganalisis tren transaksi harian, membuat dashboard KPI, dan memberikan rekomendasi berbasis data untuk tim bisnis.',
    salaryMin: 11000000,
    salaryMax: 16000000,
    workType: 'Hybrid',
    expiryDays: 21,
    status: 'Dibuka',
    createdAt: '1 hari lalu',
  },
  {
    id: 'job-4',
    companyId: 'comp-3',
    title: 'Store Manager & Head Barista',
    description:
      'Memimpin operasional harian gerai, menjaga kualitas seduhan kopi, serta melatih tim barista baru.',
    salaryMin: 5500000,
    salaryMax: 7500000,
    workType: 'Onsite',
    expiryDays: 10,
    status: 'Dibuka',
    createdAt: '3 hari lalu',
  },
];

export const INITIAL_WORKER_PROFILE: WorkerProfile = {
  id: 'worker-1',
  name: 'Raka Pratama Wijaya',
  birthPlaceDate: 'Bandung, 14 Mei 1998',
  address: 'Jl. Kemang Timur No. 12, Jakarta Selatan',
  email: 'raka.pratama@email.com',
  phone: '0812-8899-4433',
  documents: {
    cv: '',
    ijazah: '',
    portfolio: '',
  },
  documentUrls: {},
};

export const OTHER_APPLICANTS: WorkerProfile[] = [
  {
    id: 'worker-2',
    name: 'Siti Rahmawati',
    birthPlaceDate: 'Surabaya, 22 Agustus 1999',
    address: 'Jl. Darmo Permai No. 8, Surabaya',
    email: 'siti.rahma@email.com',
    phone: '0856-7711-2233',
    documents: {
      cv: 'CV_Siti_Rahmawati_UIUX.pdf',
      ijazah: 'Ijazah_S1_DKV_ITS.pdf',
      portfolio: 'https://behance.net/sitirahma',
    },
  },
  {
    id: 'worker-3',
    name: 'Budi Santoso',
    birthPlaceDate: 'Yogyakarta, 03 November 1996',
    address: 'Jl. Kaliurang KM 7, Sleman, DIY',
    email: 'budi.santoso@email.com',
    phone: '0813-9900-1122',
    documents: {
      cv: 'CV_Budi_Frontend.pdf',
      ijazah: 'Ijazah_S1_IlmuKomputer_UGM.pdf',
      portfolio: 'https://github.com/budisantoso',
    },
  },
];

export const INITIAL_APPLICATIONS: Application[] = [
  {
    id: 'app-1',
    jobId: 'job-1',
    applicantId: 'worker-3',
    queueNumber: 1,
    status: 'Shortlist',
    isShortlisted: true,
    rejectionReason: '',
    appliedAt: '2 hari lalu',
    hrdHasMessaged: true,
    messages: [
      {
        id: 'm-1',
        sender: 'hrd',
        text: 'Halo Budi, terima kasih sudah melamar posisi Frontend Developer. Profil kamu masuk shortlist kami. Apakah bersedia interview besok jam 10.00 WIB?',
        time: '10:15',
      },
      {
        id: 'm-2',
        sender: 'worker',
        text: 'Halo Kak! Terima kasih banyak. Saya bersedia untuk interview besok jam 10.00 WIB.',
        time: '10:22',
      },
    ],
  },
  {
    id: 'app-2',
    jobId: 'job-1',
    applicantId: 'worker-1',
    queueNumber: 2,
    status: 'Menunggu',
    isShortlisted: false,
    rejectionReason: '',
    appliedAt: '1 hari lalu',
    hrdHasMessaged: false,
    messages: [],
  },
  {
    id: 'app-3',
    jobId: 'job-2',
    applicantId: 'worker-2',
    queueNumber: 1,
    status: 'Menunggu',
    isShortlisted: false,
    rejectionReason: '',
    appliedAt: '3 hari lalu',
    hrdHasMessaged: false,
    messages: [],
  },
];
