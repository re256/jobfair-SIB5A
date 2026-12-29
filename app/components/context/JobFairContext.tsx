'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
} from 'react';
import { usePathname } from 'next/navigation';
import type {
  Application,
  ApplicationStatus,
  Company,
  HrdTab,
  Job,
  ToastState,
  ToastType,
  UserRole,
  VideoCallParticipant,
  VideoCallState,
  WorkerProfile,
  WorkerTab,
} from '@/app/types/jobfair';
import {
  INITIAL_APPLICATIONS,
  INITIAL_HRD_COMPANY,
  INITIAL_JOBS,
  INITIAL_WORKER_PROFILE,
  OTHER_APPLICANTS,
  OTHER_COMPANIES,
} from '@/app/lib/jobfair-data';

interface JobFairContextValue {
  workerTab: WorkerTab;
  setWorkerTab: React.Dispatch<React.SetStateAction<WorkerTab>>;
  hrdTab: HrdTab;
  setHrdTab: React.Dispatch<React.SetStateAction<HrdTab>>;
  sessionResetKey: number;
  resetNavigationState: () => void;

  hrdCompany: Company;
  setHrdCompany: React.Dispatch<React.SetStateAction<Company>>;
  hrdOnline: boolean;
  setHrdOnline: React.Dispatch<React.SetStateAction<boolean>>;
  jobs: Job[];
  setJobs: React.Dispatch<React.SetStateAction<Job[]>>;
  workerProfile: WorkerProfile;
  setWorkerProfile: React.Dispatch<React.SetStateAction<WorkerProfile>>;
  applications: Application[];
  setApplications: React.Dispatch<React.SetStateAction<Application[]>>;

  allCompanies: Company[];
  getApplicantById: (id: string) => WorkerProfile;
  getCompanyById: (id: string) => Company;
  getJobById: (id: string) => Job | undefined;

  isWorkerProfileComplete: boolean;
  isCompanyProfileComplete: boolean;

  videoCall: VideoCallState;
  micOn: boolean;
  setMicOn: React.Dispatch<React.SetStateAction<boolean>>;
  camOn: boolean;
  setCamOn: React.Dispatch<React.SetStateAction<boolean>>;
  speakerOn: boolean;
  setSpeakerOn: React.Dispatch<React.SetStateAction<boolean>>;
  hrdCallFullscreen: boolean;
  setHrdCallFullscreen: React.Dispatch<React.SetStateAction<boolean>>;
  workerCallFullscreen: boolean;
  setWorkerCallFullscreen: React.Dispatch<React.SetStateAction<boolean>>;
  hrdLocalPin: VideoCallParticipant | null;
  setHrdLocalPin: React.Dispatch<React.SetStateAction<VideoCallParticipant | null>>;
  workerLocalPin: VideoCallParticipant | null;
  setWorkerLocalPin: React.Dispatch<React.SetStateAction<VideoCallParticipant | null>>;
  handlePinForAll: (participant: VideoCallParticipant | null) => void;

  toast: ToastState | null;
  showToast: (message: string, type?: ToastType) => void;

  handleApplyJob: (jobId: string) => void;
  handleSendMessage: (appId: string, sender: UserRole, text: string) => void;
  getUnreadChatCount: (appId: string, role: UserRole) => number;
  markChatAsRead: (appId: string, role: UserRole) => void;
  handleUpdateApplicationStatus: (
    appId: string,
    status: ApplicationStatus,
    rejectionReason?: string
  ) => void;
  handleToggleShortlist: (appId: string) => void;
  handleStartVideoCall: (app: Application) => void;
  handleAcceptVideoCall: () => void;
  handleEndVideoCall: () => void;
}

const JobFairContext = createContext<JobFairContextValue | null>(null);

export function JobFairProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Tab Navigation State
  const [workerTab, setWorkerTab] = useState<WorkerTab>('home');
  const [hrdTab, setHrdTab] = useState<HrdTab>('jobs');
  const [sessionResetKey, setSessionResetKey] = useState<number>(0);

  // Shared Two-Way Real-Time State
  const [hrdCompany, setHrdCompany] = useState<Company>(INITIAL_HRD_COMPANY);
  const [hrdOnline, setHrdOnline] = useState<boolean>(false);
  const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS);
  const [workerProfile, setWorkerProfile] = useState<WorkerProfile>(INITIAL_WORKER_PROFILE);
  const [applications, setApplications] = useState<Application[]>(INITIAL_APPLICATIONS);
  const [readIncomingByRole, setReadIncomingByRole] = useState<
    Record<UserRole, Record<string, number>>
  >({
    worker: {},
    hrd: {},
  });

  // Video Call Shared State (Triggered by HRD -> Received by Worker)
  const [videoCall, setVideoCall] = useState<VideoCallState>({
    status: 'idle',
    applicationId: null,
    applicantName: '',
    companyName: '',
    jobTitle: '',
    queueNumber: 1,
    pinnedForAll: null,
    pinBroadcastVersion: 0,
  });
  const [micOn, setMicOn] = useState<boolean>(true);
  const [camOn, setCamOn] = useState<boolean>(true);
  const [speakerOn, setSpeakerOn] = useState<boolean>(true);
  const [hrdCallFullscreen, setHrdCallFullscreen] = useState<boolean>(true);
  const [workerCallFullscreen, setWorkerCallFullscreen] = useState<boolean>(false);
  const [hrdLocalPin, setHrdLocalPin] = useState<VideoCallParticipant | null>(null);
  const [workerLocalPin, setWorkerLocalPin] = useState<VideoCallParticipant | null>(null);

  const resetNavigationState = useCallback(() => {
    setWorkerTab('home');
    setHrdTab('jobs');
    setHrdOnline(false);
    setVideoCall({
      status: 'idle',
      applicationId: null,
      applicantName: '',
      companyName: '',
      jobTitle: '',
      queueNumber: 1,
      pinnedForAll: null,
      pinBroadcastVersion: 0,
    });
    setHrdCallFullscreen(true);
    setWorkerCallFullscreen(false);
    setHrdLocalPin(null);
    setWorkerLocalPin(null);
    setSessionResetKey((prev) => prev + 1);
  }, []);

  // Toast Notification State
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Auto-Offline Simulation for HRD using visibilitychange & beforeunload
  useEffect(() => {
    const isHrdRoute = pathname?.startsWith('/dashboard/hrd');

    const handleVisibilityChange = () => {
      if (document.hidden && isHrdRoute) {
        setHrdOnline(false);
      }
    };
    const handleBeforeUnload = () => {
      if (isHrdRoute) {
        setHrdOnline(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [pathname]);

  // Profile Completeness Checks
  const isWorkerProfileComplete = Boolean(
    workerProfile.name.trim() &&
      workerProfile.birthPlaceDate.trim() &&
      workerProfile.address.trim() &&
      workerProfile.email.trim() &&
      workerProfile.phone.trim() &&
      workerProfile.documents.cv.trim()
  );

  const isCompanyProfileComplete = Boolean(
    hrdCompany.name.trim() &&
      hrdCompany.email.trim() &&
      hrdCompany.industry.trim() &&
      hrdCompany.address.trim() &&
      hrdCompany.phone.trim() &&
      hrdCompany.website.trim() &&
      hrdCompany.description.trim()
  );

  // Public Companies List (only expose HRD's company once its profile is completed or it has posted jobs)
  const allCompanies = useMemo<Company[]>(() => {
    const hasHrdListing =
      isCompanyProfileComplete ||
      (hrdCompany.name.trim() !== '' && jobs.some((j) => j.companyId === hrdCompany.id));
    return hasHrdListing ? [hrdCompany, ...OTHER_COMPANIES] : [...OTHER_COMPANIES];
  }, [hrdCompany, isCompanyProfileComplete, jobs]);

  // Lookups
  const getApplicantById = useCallback(
    (id: string): WorkerProfile => {
      if (id === workerProfile.id) return workerProfile;
      return OTHER_APPLICANTS.find((a) => a.id === id) || workerProfile;
    },
    [workerProfile]
  );

  const getCompanyById = useCallback(
    (id: string): Company => allCompanies.find((c) => c.id === id) || hrdCompany,
    [allCompanies, hrdCompany]
  );

  const getJobById = useCallback(
    (id: string): Job | undefined => jobs.find((j) => j.id === id),
    [jobs]
  );

  // Shared Actions (Two-Way)
  const handleApplyJob = useCallback(
    (jobId: string) => {
      if (!isWorkerProfileComplete) {
        showToast('Lengkapi Profil & unggah CV terlebih dahulu sebelum melamar!', 'warning');
        setWorkerTab('profile');
        return;
      }
      const alreadyApplied = applications.some(
        (a) => a.jobId === jobId && a.applicantId === workerProfile.id
      );
      if (alreadyApplied) {
        showToast('Anda sudah melamar pada lowongan ini.', 'info');
        return;
      }
      const jobApps = applications.filter((a) => a.jobId === jobId);
      const nextQueue = jobApps.length + 1;
      const newApp: Application = {
        id: `app-${Date.now()}`,
        jobId,
        applicantId: workerProfile.id,
        queueNumber: nextQueue,
        status: 'Menunggu',
        isShortlisted: false,
        rejectionReason: '',
        appliedAt: 'Baru saja',
        hrdHasMessaged: false,
        messages: [],
      };
      setApplications((prev) => [newApp, ...prev]);
      showToast(`Lamaran berhasil dikirim! Nomor antrean Anda: #${nextQueue}`, 'success');
    },
    [applications, isWorkerProfileComplete, showToast, workerProfile.id]
  );

  const handleSendMessage = useCallback(
    (appId: string, sender: UserRole, text: string) => {
      if (!text.trim()) return;
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== appId) return app;
          return {
            ...app,
            hrdHasMessaged: sender === 'hrd' ? true : app.hrdHasMessaged,
            messages: [
              ...app.messages,
              { id: `msg-${Date.now()}`, sender, text: text.trim(), time: timeStr },
            ],
          };
        })
      );
    },
    []
  );

  const getUnreadChatCount = useCallback(
    (appId: string, role: UserRole): number => {
      const app = applications.find((a) => a.id === appId);
      if (!app) return 0;
      const incomingCount = app.messages.filter((m) => m.sender !== role).length;
      const seenCount = readIncomingByRole[role][appId] ?? 0;
      return Math.max(0, incomingCount - seenCount);
    },
    [applications, readIncomingByRole]
  );

  const markChatAsRead = useCallback(
    (appId: string, role: UserRole) => {
      const app = applications.find((a) => a.id === appId);
      if (!app) return;
      const incomingCount = app.messages.filter((m) => m.sender !== role).length;
      setReadIncomingByRole((prev) => {
        if ((prev[role][appId] ?? 0) === incomingCount) return prev;
        return {
          ...prev,
          [role]: {
            ...prev[role],
            [appId]: incomingCount,
          },
        };
      });
    },
    [applications]
  );

  const handleUpdateApplicationStatus = useCallback(
    (appId: string, status: ApplicationStatus, rejectionReason = '') => {
      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== appId) return app;
          return {
            ...app,
            status,
            isShortlisted: status === 'Shortlist' ? true : app.isShortlisted,
            rejectionReason: status === 'Ditolak' ? rejectionReason : '',
          };
        })
      );
      showToast(`Status pelamar diperbarui menjadi "${status}".`, 'success');
    },
    [showToast]
  );

  const handleToggleShortlist = useCallback((appId: string) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== appId) return app;
        const nextShortlist = !app.isShortlisted;
        return {
          ...app,
          isShortlisted: nextShortlist,
          status: nextShortlist && app.status === 'Menunggu' ? 'Shortlist' : app.status,
        };
      })
    );
  }, []);

  const handleStartVideoCall = useCallback(
    (app: Application) => {
      const job = getJobById(app.jobId);
      const applicant = getApplicantById(app.applicantId);
      setHrdCallFullscreen(true);
      setWorkerCallFullscreen(false);
      setHrdLocalPin(null);
      setWorkerLocalPin(null);
      setVideoCall({
        status: 'ringing',
        applicationId: app.id,
        applicantName: applicant.name,
        companyName: hrdCompany.name,
        jobTitle: job?.title || 'Interview',
        queueNumber: app.queueNumber,
        pinnedForAll: null,
        pinBroadcastVersion: 0,
      });
      showToast(`Memanggil ${applicant.name}... Menunggu pelamar menerima panggilan.`, 'info');
    },
    [getApplicantById, getJobById, hrdCompany.name, showToast]
  );

  const handleAcceptVideoCall = useCallback(() => {
    setWorkerCallFullscreen(false);
    setHrdCallFullscreen(true);
    setVideoCall((prev) => ({ ...prev, status: 'active' }));
  }, []);

  const handlePinForAll = useCallback((participant: VideoCallParticipant | null) => {
    setHrdLocalPin(null);
    setWorkerLocalPin(null);
    setVideoCall((prev) => ({
      ...prev,
      pinnedForAll: participant,
      pinBroadcastVersion: prev.pinBroadcastVersion + 1,
    }));
  }, []);

  const handleEndVideoCall = useCallback(() => {
    setVideoCall({
      status: 'idle',
      applicationId: null,
      applicantName: '',
      companyName: '',
      jobTitle: '',
      queueNumber: 1,
      pinnedForAll: null,
      pinBroadcastVersion: 0,
    });
    setHrdCallFullscreen(true);
    setWorkerCallFullscreen(false);
    setHrdLocalPin(null);
    setWorkerLocalPin(null);
    showToast('Panggilan video berakhir.', 'info');
  }, [showToast]);

  const value: JobFairContextValue = {
    workerTab,
    setWorkerTab,
    hrdTab,
    setHrdTab,
    sessionResetKey,
    resetNavigationState,
    hrdCompany,
    setHrdCompany,
    hrdOnline,
    setHrdOnline,
    jobs,
    setJobs,
    workerProfile,
    setWorkerProfile,
    applications,
    setApplications,
    allCompanies,
    getApplicantById,
    getCompanyById,
    getJobById,
    isWorkerProfileComplete,
    isCompanyProfileComplete,
    videoCall,
    micOn,
    setMicOn,
    camOn,
    setCamOn,
    speakerOn,
    setSpeakerOn,
    hrdCallFullscreen,
    setHrdCallFullscreen,
    workerCallFullscreen,
    setWorkerCallFullscreen,
    hrdLocalPin,
    setHrdLocalPin,
    workerLocalPin,
    setWorkerLocalPin,
    handlePinForAll,
    toast,
    showToast,
    handleApplyJob,
    handleSendMessage,
    getUnreadChatCount,
    markChatAsRead,
    handleUpdateApplicationStatus,
    handleToggleShortlist,
    handleStartVideoCall,
    handleAcceptVideoCall,
    handleEndVideoCall,
  };

  return <JobFairContext.Provider value={value}>{children}</JobFairContext.Provider>;
}

export function useJobFair(): JobFairContextValue {
  const ctx = useContext(JobFairContext);
  if (!ctx) {
    throw new Error('useJobFair must be used inside a JobFairProvider');
  }
  return ctx;
}
