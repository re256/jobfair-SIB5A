'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeftRight,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Phone,
  Pin,
  PinOff,
  User,
  Users,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useJobFair } from '@/app/components/context/JobFairContext';
import type { VideoCallParticipant } from '@/app/types/jobfair';

type FullscreenStageMode = 'spotlight' | 'grid' | 'minimized-pip';
type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

const CALL_CARD_SURFACE: React.CSSProperties = {
  border: '2px solid #DF6A50',
  backgroundColor: '#232B33',
};

type VoiceBands = [number, number, number, number, number];
const ZERO_BANDS: VoiceBands = [0, 0, 0, 0, 0];

function useSelfVoiceBands(enabled: boolean): VoiceBands {
  const [bands, setBands] = useState<VoiceBands>(ZERO_BANDS);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    let rafId: number | null = null;
    let fallbackTimer: ReturnType<typeof setInterval> | null = null;
    let stream: MediaStream | null = null;
    let audioCtx: AudioContext | null = null;

    const startSimulatedFallback = () => {
      let tick = 0;
      fallbackTimer = setInterval(() => {
        if (cancelled) return;
        tick += 1;
        // Cycle: quiet dots -> speaking burst -> quiet dots
        const phase = tick % 44;
        const speaking = phase >= 10 && phase <= 26;
        if (!speaking) {
          setBands(ZERO_BANDS);
          return;
        }
        const t = tick * 0.55;
        setBands([
          Math.max(0, Math.min(1, 0.28 + Math.sin(t) * 0.25)),
          Math.max(0, Math.min(1, 0.55 + Math.sin(t * 1.4 + 0.8) * 0.35)),
          Math.max(0, Math.min(1, 0.72 + Math.cos(t * 1.7) * 0.28)),
          Math.max(0, Math.min(1, 0.52 + Math.sin(t * 1.3 + 2.1) * 0.35)),
          Math.max(0, Math.min(1, 0.26 + Math.cos(t * 1.1 + 0.5) * 0.22)),
        ]);
      }, 95);
    };

    const startMicDetection = async () => {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        startSimulatedFallback();
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }
        const AudioContextCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioContextCtor) {
          stream.getTracks().forEach((tr) => tr.stop());
          startSimulatedFallback();
          return;
        }
        audioCtx = new AudioContextCtor();
        if (audioCtx.state === 'suspended') {
          void audioCtx.resume().catch(() => {});
        }
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.65;
        source.connect(analyser);

        const data = new Uint8Array(analyser.frequencyBinCount);
        const binIndices = [2, 4, 6, 9, 12];
        const weights = [0.65, 0.9, 1.0, 0.88, 0.65];

        const sample = () => {
          if (cancelled) return;
          analyser.getByteFrequencyData(data);
          // Compute overall speech energy with a clean noise floor so silence = crisp resting dots
          const next = binIndices.map((bin, idx) => {
            const raw = (data[bin] ?? 0) / 255;
            const gated = raw < 0.14 ? 0 : (raw - 0.14) / 0.65;
            return Math.max(0, Math.min(1, gated * weights[idx]));
          }) as VoiceBands;
          setBands(next);
          rafId = window.requestAnimationFrame(sample);
        };
        rafId = window.requestAnimationFrame(sample);
      } catch {
        if (!cancelled) {
          startSimulatedFallback();
        }
      }
    };

    void startMicDetection();

    return () => {
      cancelled = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (fallbackTimer !== null) clearInterval(fallbackTimer);
      if (stream) stream.getTracks().forEach((tr) => tr.stop());
      if (audioCtx) void audioCtx.close().catch(() => {});
    };
  }, [enabled]);

  return enabled ? bands : ZERO_BANDS;
}

function useSelfCameraStream(
  enabled: boolean,
  onUnavailable?: () => void
): MediaStream | null {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const onUnavailableRef = useRef(onUnavailable);

  useEffect(() => {
    onUnavailableRef.current = onUnavailable;
  }, [onUnavailable]);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    let activeStream: MediaStream | null = null;

    const startCamera = async () => {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) {
          onUnavailableRef.current?.();
        }
        return;
      }
      try {
        activeStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        if (cancelled) {
          activeStream.getTracks().forEach((tr) => tr.stop());
          return;
        }
        setStream(activeStream);
      } catch {
        if (!cancelled) {
          setStream(null);
          onUnavailableRef.current?.();
        }
      }
    };

    void startCamera();

    return () => {
      cancelled = true;
      if (activeStream) {
        activeStream.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, [enabled]);

  return enabled && stream?.active ? stream : null;
}

function LiveCameraFeed({
  stream,
  mirrored = true,
}: {
  stream: MediaStream;
  mirrored?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.srcObject = stream;
    void videoEl.play().catch(() => {});
    return () => {
      videoEl.srcObject = null;
    };
  }, [stream]);

  return (
    <div className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`w-full h-full object-cover ${mirrored ? '-scale-x-100' : ''}`}
      />
    </div>
  );
}

function useRemoteVoiceBands(enabled: boolean): VoiceBands {
  const [bands, setBands] = useState<VoiceBands>(ZERO_BANDS);

  useEffect(() => {
    if (!enabled) return;
    let tick = 0;
    const timer = setInterval(() => {
      tick += 1;
      const phase = tick % 50;
      const speaking = phase >= 6 && phase <= 24;
      if (!speaking) {
        setBands(ZERO_BANDS);
        return;
      }
      const t = tick * 0.6;
      setBands([
        Math.max(0, Math.min(1, 0.25 + Math.sin(t * 1.1 + 0.4) * 0.22)),
        Math.max(0, Math.min(1, 0.55 + Math.cos(t * 1.4) * 0.32)),
        Math.max(0, Math.min(1, 0.74 + Math.sin(t * 1.8) * 0.26)),
        Math.max(0, Math.min(1, 0.52 + Math.cos(t * 1.3 + 1.5) * 0.34)),
        Math.max(0, Math.min(1, 0.26 + Math.sin(t * 0.9 + 2.0) * 0.22)),
      ]);
    }, 95);
    return () => clearInterval(timer);
  }, [enabled]);

  return enabled ? bands : ZERO_BANDS;
}

function VoiceFrequencyDots({
  bands,
  compact = false,
}: {
  bands: VoiceBands;
  compact?: boolean;
}) {
  const dotSize = compact ? 3.5 : 4.5;
  const maxExtraHeight = compact ? 11 : 18;
  const containerHeight = compact ? 16 : 24;
  const gap = compact ? 4 : 5;

  return (
    <div
      className="flex items-center justify-center"
      style={{ height: `${containerHeight}px`, gap: `${gap}px` }}
      aria-hidden="true"
    >
      {bands.map((level, idx) => {
        const height = dotSize + level * maxExtraHeight;
        return (
          <span
            key={idx}
            className="rounded-full bg-white transition-[height] duration-75 ease-out"
            style={{
              width: `${dotSize}px`,
              height: `${height.toFixed(1)}px`,
            }}
          />
        );
      })}
    </div>
  );
}

function ExpandFourArrowsIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 4H4v5" />
      <path d="M4 4l5.5 5.5" />
      <path d="M15 4h5v5" />
      <path d="M20 4l-5.5 5.5" />
      <path d="M9 20H4v-5" />
      <path d="M4 20l5.5-5.5" />
      <path d="M15 20h5v-5" />
      <path d="M20 20l-5.5-5.5" />
    </svg>
  );
}

function CollapseFourArrowsIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 9h5V4" />
      <path d="M9 9L3.5 3.5" />
      <path d="M20 9h-5V4" />
      <path d="M15 9l5.5-5.5" />
      <path d="M4 15h5v5" />
      <path d="M9 15l-5.5 5.5" />
      <path d="M20 15h-5v5" />
      <path d="M15 15l5.5 5.5" />
    </svg>
  );
}

function FourDotsGridIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="6.5" cy="6.5" r="2.2" />
      <circle cx="13.5" cy="6.5" r="2.2" />
      <circle cx="6.5" cy="13.5" r="2.2" />
      <circle cx="13.5" cy="13.5" r="2.2" />
    </svg>
  );
}

function ParticipantAvatar({
  sizePx,
  avatarUrl,
  alt,
  bands,
  compactWave = false,
}: {
  sizePx: number;
  avatarUrl?: string;
  alt: string;
  bands: VoiceBands;
  compactWave?: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center shrink-0">
      <div
        className="rounded-full p-[2px] bg-[#DF6A50] shadow-md flex items-center justify-center overflow-hidden transition-all"
        style={{ width: `${sizePx}px`, height: `${sizePx}px` }}
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt={alt}
            className="w-full h-full rounded-full object-cover bg-[#232B33]"
          />
        ) : (
          <div className="w-full h-full rounded-full bg-[#DF6A50]" />
        )}
      </div>
      <div className={compactWave ? 'mt-1.5' : 'mt-2.5'}>
        <VoiceFrequencyDots bands={bands} compact={compactWave} />
      </div>
    </div>
  );
}

export function VideoCallOverlay() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hrdCompany,
    workerProfile,
    applications,
    getApplicantById,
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
    handleAcceptVideoCall,
    handleEndVideoCall,
    showToast,
  } = useJobFair();

  const role: VideoCallParticipant = pathname?.startsWith('/dashboard/hrd') ? 'hrd' : 'worker';
  const isFullscreen = role === 'hrd' ? hrdCallFullscreen : workerCallFullscreen;
  const setIsFullscreen = role === 'hrd' ? setHrdCallFullscreen : setWorkerCallFullscreen;

  const isCallInSession =
    videoCall.status === 'active' || (role === 'hrd' && videoCall.status === 'ringing');
  const selfVoiceBands = useSelfVoiceBands(isCallInSession && micOn);
  const selfCameraStream = useSelfCameraStream(isCallInSession && camOn, () => {
    showToast('Kamera tidak tersedia atau izin ditolak — menampilkan foto profil.', 'info');
  });
  const remoteVoiceBands = useRemoteVoiceBands(videoCall.status === 'active' && speakerOn);

  const [stageMode, setStageMode] = useState<FullscreenStageMode>('spotlight');
  const [openPinMenuTarget, setOpenPinMenuTarget] = useState<VideoCallParticipant | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const pipRef = useRef<HTMLDivElement | null>(null);
  const pipMovedRef = useRef<boolean>(false);

  // Fullscreen PiP Box / Minimized Pill Position (null = default bottom-right anchor; set when user drags)
  const [pipPos, setPipPos] = useState<{ x: number; y: number } | null>(null);

  // Windowed Floating Call Box Position & Size (centered initially, freely draggable & resizable)
  const [popupBox, setPopupBox] = useState<{
    x: number | null;
    y: number | null;
    width: number;
    height: number;
  }>({
    x: null,
    y: null,
    width: 600,
    height: 430,
  });

  const dragStateRef = useRef<{
    type: 'move' | 'resize' | 'move-pip';
    dir?: ResizeDirection;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  // Keep popup & dragged PiP within viewport bounds on window resize
  useEffect(() => {
    const handleViewportResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setPopupBox((prev) => {
        const w = Math.min(prev.width, vw - 24);
        const h = Math.min(prev.height, vh - 24);
        if (prev.x === null || prev.y === null) {
          return { ...prev, width: w, height: h };
        }
        const x = Math.min(Math.max(12, prev.x), Math.max(12, vw - w - 12));
        const y = Math.min(Math.max(12, prev.y), Math.max(12, vh - h - 12));
        return { x, y, width: w, height: h };
      });
      setPipPos((prev) => {
        if (!prev) return null;
        const rect = pipRef.current?.getBoundingClientRect();
        const pw = rect?.width ?? 245;
        const ph = rect?.height ?? 154;
        return {
          x: Math.min(Math.max(16, prev.x), Math.max(16, vw - pw - 16)),
          y: Math.min(Math.max(16, prev.y), Math.max(16, vh - ph - 16)),
        };
      });
    };
    window.addEventListener('resize', handleViewportResize);
    return () => window.removeEventListener('resize', handleViewportResize);
  }, []);

  // Pointer drag / resize listeners for windowed popup and fullscreen PiP box
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const state = dragStateRef.current;
      if (!state) return;
      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const minW = 340;
      const minH = 300;
      const maxW = vw - 24;
      const maxH = vh - 24;

      if (state.type === 'move-pip') {
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
          pipMovedRef.current = true;
        }
        const nextX = Math.min(Math.max(16, state.origX + dx), Math.max(16, vw - state.origW - 16));
        const nextY = Math.min(Math.max(16, state.origY + dy), Math.max(16, vh - state.origH - 16));
        setPipPos({ x: nextX, y: nextY });
        return;
      }

      if (state.type === 'move') {
        const nextX = Math.min(Math.max(12, state.origX + dx), Math.max(12, vw - state.origW - 12));
        const nextY = Math.min(Math.max(12, state.origY + dy), Math.max(12, vh - state.origH - 12));
        setPopupBox((prev) => ({ ...prev, x: nextX, y: nextY }));
        return;
      }

      const dir = state.dir || 'se';
      let nextX = state.origX;
      let nextY = state.origY;
      let nextW = state.origW;
      let nextH = state.origH;

      if (dir.includes('e')) {
        nextW = Math.min(Math.max(minW, state.origW + dx), vw - state.origX - 12);
      }
      if (dir.includes('s')) {
        nextH = Math.min(Math.max(minH, state.origH + dy), vh - state.origY - 12);
      }
      if (dir.includes('w')) {
        const candidateW = Math.min(Math.max(minW, state.origW - dx), state.origX + state.origW - 12);
        nextX = state.origX + (state.origW - candidateW);
        nextW = candidateW;
      }
      if (dir.includes('n')) {
        const candidateH = Math.min(Math.max(minH, state.origH - dy), state.origY + state.origH - 12);
        nextY = state.origY + (state.origH - candidateH);
        nextH = candidateH;
      }

      nextW = Math.min(nextW, maxW);
      nextH = Math.min(nextH, maxH);
      setPopupBox({
        x: Math.max(12, nextX),
        y: Math.max(12, nextY),
        width: nextW,
        height: nextH,
      });
    };

    const handlePointerUp = () => {
      dragStateRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  // Close HRD pin dropdown when clicking outside
  useEffect(() => {
    if (!openPinMenuTarget) return;
    const handleClickOutside = () => setOpenPinMenuTarget(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, [openPinMenuTarget]);

  const startMovePip = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = pipRef.current?.getBoundingClientRect();
    if (!rect) return;
    e.preventDefault();
    pipMovedRef.current = false;
    dragStateRef.current = {
      type: 'move-pip',
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
      origW: rect.width,
      origH: rect.height,
    };
  };

  const handleEndCallCleanup = () => {
    setPipPos(null);
    setStageMode('spotlight');
    setOpenPinMenuTarget(null);
    handleEndVideoCall();
  };

  const getCurrentRect = () => {
    const rect = popupRef.current?.getBoundingClientRect();
    if (rect) {
      return { x: rect.left, y: rect.top, w: rect.width, h: rect.height };
    }
    return {
      x: popupBox.x ?? Math.max(12, Math.round((window.innerWidth - popupBox.width) / 2)),
      y: popupBox.y ?? Math.max(12, Math.round((window.innerHeight - popupBox.height) / 2)),
      w: popupBox.width,
      h: popupBox.height,
    };
  };

  const startMove = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    const cur = getCurrentRect();
    dragStateRef.current = {
      type: 'move',
      startX: e.clientX,
      startY: e.clientY,
      origX: cur.x,
      origY: cur.y,
      origW: cur.w,
      origH: cur.h,
    };
  };

  const startResize = (dir: ResizeDirection, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const cur = getCurrentRect();
    dragStateRef.current = {
      type: 'resize',
      dir,
      startX: e.clientX,
      startY: e.clientY,
      origX: cur.x,
      origY: cur.y,
      origW: cur.w,
      origH: cur.h,
    };
  };

  if (videoCall.status === 'idle') {
    return null;
  }

  // Participant identity metadata
  const selfRole: VideoCallParticipant = role;
  const remoteRole: VideoCallParticipant = role === 'hrd' ? 'worker' : 'hrd';

  const activeCallApp = applications.find((a) => a.id === videoCall.applicationId);
  const workerAvatarUrl = activeCallApp
    ? getApplicantById(activeCallApp.applicantId).avatarUrl
    : workerProfile.avatarUrl;

  const getParticipantLabel = (participant: VideoCallParticipant): string => {
    if (participant === selfRole) return 'Anda';
    return participant === 'hrd' ? videoCall.companyName : videoCall.applicantName;
  };

  const getParticipantAvatar = (participant: VideoCallParticipant): string | undefined => {
    return participant === 'hrd' ? hrdCompany.avatarUrl : workerAvatarUrl;
  };

  const getParticipantVoiceBands = (participant: VideoCallParticipant): VoiceBands => {
    return participant === selfRole ? selfVoiceBands : remoteVoiceBands;
  };

  // Resolve effective pin per dashboard
  const localPin = role === 'hrd' ? hrdLocalPin : workerLocalPin;
  const effectivePin: VideoCallParticipant | null = localPin ?? videoCall.pinnedForAll;

  // Main spotlight participant vs PiP participant
  const mainParticipant: VideoCallParticipant = effectivePin ?? remoteRole;
  const pipParticipant: VideoCallParticipant = mainParticipant === 'hrd' ? 'worker' : 'hrd';

  const isPinnedGlobally = (participant: VideoCallParticipant) =>
    videoCall.pinnedForAll === participant;

  const isPinnedLocally = (participant: VideoCallParticipant) => localPin === participant;

  const isPinnedEffectively = (participant: VideoCallParticipant) =>
    effectivePin === participant;

  const canPinParticipant = (participant: VideoCallParticipant): boolean => {
    if (role === 'hrd') return true;
    // Worker can ONLY pin themselves for themselves (never for everyone, never the company)
    return participant === 'worker';
  };

  const releaseSelfPin = () => {
    if (role === 'hrd') {
      setHrdLocalPin(null);
      if (videoCall.pinnedForAll === 'hrd') {
        handlePinForAll(null);
      }
    } else {
      setWorkerLocalPin(null);
    }
  };

  const handleWorkerSelfPinToggle = () => {
    if (workerLocalPin === 'worker') {
      setWorkerLocalPin(null);
    } else {
      setWorkerLocalPin('worker');
      setStageMode('spotlight');
    }
  };

  const handleHrdPinForSelf = () => {
    setOpenPinMenuTarget(null);
    if (videoCall.pinnedForAll === 'hrd') {
      handlePinForAll(null);
    }
    setHrdLocalPin('hrd');
    setStageMode('spotlight');
  };

  const handleHrdPinForAll = () => {
    setOpenPinMenuTarget(null);
    setStageMode('spotlight');
    handlePinForAll('hrd');
  };

  const handleHrdUnpin = () => {
    setOpenPinMenuTarget(null);
    releaseSelfPin();
  };

  // Reusable 4-button control pill (exact match to 6.png, 7.png, 8.png, 9.png)
  const renderControlPill = (compact = false) => {
    const btnClass = compact ? 'w-9 h-9' : 'w-11 h-11';
    const iconClass = compact ? 'w-4 h-4' : 'w-5 h-5';

    return (
      <div
        className={`inline-flex items-center rounded-full border border-white/55 bg-[#232B33]/85 backdrop-blur-sm ${
          compact ? 'gap-2 px-2.5 py-1.5' : 'gap-3 px-3.5 py-2'
        }`}
      >
        {/* 1. Speaker (Solid orange when ON, gray when OFF) */}
        <button
          type="button"
          onClick={() => setSpeakerOn((v) => !v)}
          className={`${btnClass} rounded-full flex items-center justify-center text-white transition-all ios-press cursor-pointer ${
            speakerOn
              ? 'bg-[#DF6A50] hover:bg-[#C8563D] shadow-sm'
              : 'bg-[#7F848A] hover:bg-[#93989F]'
          }`}
          title={speakerOn ? 'Matikan speaker' : 'Nyalakan speaker'}
          aria-label={speakerOn ? 'Matikan speaker' : 'Nyalakan speaker'}
        >
          {speakerOn ? <Volume2 className={iconClass} /> : <VolumeX className={iconClass} />}
        </button>

        {/* 2. Camera (Solid orange when ON, gray when OFF) */}
        <button
          type="button"
          onClick={() => setCamOn((v) => !v)}
          className={`${btnClass} rounded-full flex items-center justify-center text-white transition-all ios-press cursor-pointer ${
            camOn
              ? 'bg-[#DF6A50] hover:bg-[#C8563D] shadow-sm'
              : 'bg-[#7F848A] hover:bg-[#93989F]'
          }`}
          title={camOn ? 'Matikan kamera' : 'Nyalakan kamera'}
          aria-label={camOn ? 'Matikan kamera' : 'Nyalakan kamera'}
        >
          {camOn ? <Video className={iconClass} /> : <VideoOff className={iconClass} />}
        </button>

        {/* 3. Microphone (Solid orange when ON, gray when OFF) */}
        <button
          type="button"
          onClick={() => setMicOn((v) => !v)}
          className={`${btnClass} rounded-full flex items-center justify-center text-white transition-all ios-press cursor-pointer ${
            micOn
              ? 'bg-[#DF6A50] hover:bg-[#C8563D] shadow-sm'
              : 'bg-[#7F848A] hover:bg-[#93989F]'
          }`}
          title={micOn ? 'Matikan mikrofon' : 'Nyalakan mikrofon'}
          aria-label={micOn ? 'Matikan mikrofon' : 'Nyalakan mikrofon'}
        >
          {micOn ? <Mic className={iconClass} /> : <MicOff className={iconClass} />}
        </button>

        {/* 4. End Call */}
        <button
          type="button"
          onClick={handleEndCallCleanup}
          className={`${btnClass} rounded-full bg-[#E01E26] hover:bg-[#C8161E] flex items-center justify-center text-white transition-all ios-press cursor-pointer shadow-sm`}
          title="Akhiri Panggilan"
          aria-label="Akhiri Panggilan"
        >
          <Phone className={`${iconClass} rotate-[135deg]`} />
        </button>
      </div>
    );
  };

  // Top-right corner status badges: [Pin (left)] [Mute] [Off-cam] — icon only, no text
  const renderTopRightStatusBadges = (
    participant: VideoCallParticipant,
    options: { showPin?: boolean; compact?: boolean } = {}
  ) => {
    const { showPin = true, compact = false } = options;
    const globalPinned = isPinnedGlobally(participant);
    const localPinned = isPinnedLocally(participant);
    const showPinIcon = showPin && (globalPinned || localPinned);
    const showMicOff = participant === selfRole && !micOn;
    const showCamOff = participant === selfRole && !camOn;

    if (!showPinIcon && !showMicOff && !showCamOff) return null;

    const badgeSize = compact ? 'w-6 h-6' : 'w-7 h-7 sm:w-8 sm:h-8';
    const iconSize = compact ? 'w-3 h-3' : 'w-3.5 h-3.5 sm:w-4 sm:h-4';
    const posClass = compact ? 'top-2.5 right-2.5 gap-1' : 'top-3 right-3 sm:top-4 sm:right-4 gap-1.5';

    return (
      <div className={`absolute ${posClass} z-20 flex items-center`}>
        {showPinIcon && (
          <div
            title={globalPinned && !localPinned ? 'Disematkan untuk semua' : 'Disematkan'}
            aria-label={globalPinned && !localPinned ? 'Disematkan untuk semua' : 'Disematkan'}
            className={`${badgeSize} rounded-full bg-[#DF6A50] text-white flex items-center justify-center shadow-md`}
          >
            <Pin className={iconSize} />
          </div>
        )}
        {showMicOff && (
          <div
            title="Mikrofon dimatikan"
            aria-label="Mikrofon dimatikan"
            className={`${badgeSize} rounded-full bg-[#DF6A50] text-white flex items-center justify-center shadow-md`}
          >
            <MicOff className={iconSize} />
          </div>
        )}
        {showCamOff && (
          <div
            title="Kamera dimatikan"
            aria-label="Kamera dimatikan"
            className={`${badgeSize} rounded-full bg-[#DF6A50] text-white flex items-center justify-center shadow-md`}
          >
            <VideoOff className={iconSize} />
          </div>
        )}
      </div>
    );
  };

  // Floating 3-action pill menu — ONLY shown on the current user's own tile ("Anda")
  const renderTileActionPill = (participant: VideoCallParticipant) => {
    // Strictly appear ONLY on the logged-in user's own box ("Anda"), never on the other participant's box
    if (participant !== selfRole) return null;

    const showPin = canPinParticipant(participant);
    const pinnedActive = isPinnedEffectively(participant);
    const menuOpen = openPinMenuTarget === participant;
    const isHrdLocallyPinned = isPinnedLocally('hrd');
    const isHrdGloballyPinned = isPinnedGlobally('hrd');
    const isHrdAnyPinned = isHrdLocallyPinned || isHrdGloballyPinned;

    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-white/65 bg-[#232B33]/88 backdrop-blur-sm shadow-lg transition-opacity duration-150 ${
          menuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
        }`}
      >
        {/* 1. Grid / Split View Toggle (transparent by default; gray circle on hover; auto-unpins if pinned) */}
        <button
          type="button"
          onClick={() => {
            setOpenPinMenuTarget(null);
            releaseSelfPin();
            setStageMode((prev) => (prev === 'grid' ? 'spotlight' : 'grid'));
          }}
          className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            stageMode === 'grid'
              ? 'bg-[#DF6A50] text-white'
              : 'text-white hover:bg-[#7F848A]/85'
          }`}
          title={stageMode === 'grid' ? 'Kembali ke tampilan Sorotan' : 'Tampilkan dalam bentuk kotak'}
          aria-label={
            stageMode === 'grid' ? 'Kembali ke tampilan Sorotan' : 'Tampilkan dalam bentuk kotak'
          }
        >
          <FourDotsGridIcon className="w-4 h-4" />
        </button>

        {/* 2. Minimize Self ("Anda") to horizontal pill — always available including in Grid mode; auto-unpins if pinned */}
        <button
          type="button"
          onClick={() => {
            setOpenPinMenuTarget(null);
            releaseSelfPin();
            setStageMode('minimized-pip');
          }}
          className="w-7 h-7 rounded-full flex items-center justify-center text-white hover:bg-[#7F848A]/85 transition-colors cursor-pointer"
          title="Perkecil tampilan Anda"
          aria-label="Perkecil tampilan Anda"
        >
          <Minimize2 className="w-4 h-4" />
        </button>

        {/* 3. Pin / Sematkan Button */}
        {showPin && (
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                if (role === 'worker') {
                  handleWorkerSelfPinToggle();
                } else {
                  setOpenPinMenuTarget((prev) => (prev === participant ? null : participant));
                }
              }}
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                pinnedActive
                  ? 'bg-[#DF6A50] text-white'
                  : 'text-white hover:bg-[#7F848A]/85'
              }`}
              title={
                role === 'worker'
                  ? pinnedActive
                    ? 'Lepaskan sematan'
                    : 'Sematkan diri sendiri'
                  : 'Opsi Sematkan'
              }
              aria-label="Sematkan"
            >
              {pinnedActive && role === 'worker' ? (
                <PinOff className="w-4 h-4" />
              ) : (
                <Pin className="w-4 h-4" />
              )}
            </button>

            {/* HRD-Only Pin Scope Popover: always exactly 2 contextual options */}
            {role === 'hrd' && menuOpen && (
              <div
                style={CALL_CARD_SURFACE}
                className="animate-ios-popover-up absolute bottom-full right-0 mb-2.5 w-60 rounded-2xl shadow-2xl p-1.5 z-30 text-left"
              >
                {!isHrdAnyPinned ? (
                  <>
                    <button
                      type="button"
                      onClick={handleHrdPinForSelf}
                      className="w-full px-2.5 py-2 rounded-xl text-xs font-medium text-white hover:bg-white/10 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-[#DF6A50] shrink-0" />
                      <span>Sematkan untuk diri sendiri</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleHrdPinForAll}
                      className="w-full px-2.5 py-2 rounded-xl text-xs font-medium text-white hover:bg-white/10 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Users className="w-3.5 h-3.5 text-[#DF6A50] shrink-0" />
                      <span>Sematkan untuk semua</span>
                    </button>
                  </>
                ) : (
                  <>
                    {isHrdGloballyPinned && !isHrdLocallyPinned ? (
                      <button
                        type="button"
                        onClick={handleHrdPinForSelf}
                        className="w-full px-2.5 py-2 rounded-xl text-xs font-medium text-white hover:bg-white/10 flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <User className="w-3.5 h-3.5 text-[#DF6A50] shrink-0" />
                        <span>Sematkan untuk diri sendiri</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleHrdPinForAll}
                        className="w-full px-2.5 py-2 rounded-xl text-xs font-medium text-white hover:bg-white/10 flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5 text-[#DF6A50] shrink-0" />
                        <span>Sematkan untuk semua</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleHrdUnpin}
                      className="w-full px-2.5 py-2 rounded-xl text-xs font-medium text-red-300 hover:bg-white/10 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <PinOff className="w-3.5 h-3.5 shrink-0" />
                      <span>Lepaskan sematan</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // Responsive metrics for resizable windowed popup
  const isCompactWindow = popupBox.width < 460 || popupBox.height < 350;
  const isStackWindow = popupBox.width < 430;
  const windowAvatarSize = Math.round(
    Math.min(126, Math.max(54, Math.min(popupBox.width * 0.16, popupBox.height * 0.25)))
  );

  return (
    <>
      {/* 1. Incoming Video Call Top Floating Pill — ONLY on Dashboard Pelamar (NEVER on Dashboard Perusahaan) */}
      {role === 'worker' && videoCall.status === 'ringing' && (
        <div className="fixed top-5 inset-x-0 z-[60] flex justify-center px-3 pointer-events-none">
          <div
            style={CALL_CARD_SURFACE}
            className="pointer-events-auto animate-ios-island w-full max-w-[470px] rounded-full px-3 py-2.5 flex items-center gap-3.5 text-white shadow-[0_16px_42px_rgba(15,23,42,0.45)]"
          >
            {/* Left Company Avatar Circle */}
            <div className="w-12 h-12 rounded-full bg-[#CBD0D6] shrink-0 overflow-hidden flex items-center justify-center">
              {hrdCompany.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={hrdCompany.avatarUrl}
                  alt={videoCall.companyName}
                  className="w-full h-full object-cover"
                />
              ) : null}
            </div>

            {/* Center Company Name & Job Title */}
            <div className="flex-1 min-w-0 text-left">
              <h3 className="text-sm sm:text-base font-extrabold text-white uppercase tracking-tight truncate leading-tight">
                {videoCall.companyName}
              </h3>
              <p className="text-xs sm:text-sm font-medium text-white/90 truncate leading-tight mt-0.5">
                {videoCall.jobTitle}
              </p>
            </div>

            {/* Right Action Buttons (Red Decline + Bright Green Accept) */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleEndCallCleanup}
                className="w-12 h-12 rounded-full bg-[#E01E26] hover:bg-[#C8161E] text-white flex items-center justify-center transition-transform hover:scale-105 ios-press cursor-pointer shadow-sm"
                title="Tolak Panggilan"
                aria-label="Tolak Panggilan"
              >
                <Phone className="w-5 h-5 rotate-[135deg] fill-current" />
              </button>
              <button
                type="button"
                onClick={handleAcceptVideoCall}
                className="w-12 h-12 rounded-full bg-[#1EE648] hover:bg-[#19CC3E] text-white flex items-center justify-center transition-transform hover:scale-105 ios-press cursor-pointer shadow-sm"
                title="Terima Panggilan"
                aria-label="Terima Panggilan"
              >
                <Phone className="w-5 h-5 fill-current" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Active Call — Windowed Floating Resizable Popup (6.png & 8.png) */}
      {(videoCall.status === 'active' || (role === 'hrd' && videoCall.status === 'ringing')) &&
        !isFullscreen && (
          <div
            ref={popupRef}
            style={{
              ...CALL_CARD_SURFACE,
              ...(popupBox.x !== null && popupBox.y !== null
                ? { left: `${popupBox.x}px`, top: `${popupBox.y}px` }
                : {}),
              width: `min(${popupBox.width}px, calc(100vw - 24px))`,
              height: `min(${popupBox.height}px, calc(100vh - 24px))`,
            }}
            className={`animate-ios-backdrop fixed z-[60] rounded-[24px] shadow-[0_24px_64px_rgba(15,23,42,0.5)] text-white flex flex-col overflow-hidden select-none ${
              popupBox.x === null ? 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2' : ''
            }`}
          >
            {/* Invisible Edge & Corner Resize Handles */}
            <div
              onPointerDown={(e) => startResize('n', e)}
              className="absolute top-0 left-4 right-4 h-2 cursor-ns-resize z-20"
            />
            <div
              onPointerDown={(e) => startResize('s', e)}
              className="absolute bottom-0 left-4 right-4 h-2 cursor-ns-resize z-20"
            />
            <div
              onPointerDown={(e) => startResize('w', e)}
              className="absolute left-0 top-4 bottom-4 w-2 cursor-ew-resize z-20"
            />
            <div
              onPointerDown={(e) => startResize('e', e)}
              className="absolute right-0 top-4 bottom-4 w-2 cursor-ew-resize z-20"
            />
            <div
              onPointerDown={(e) => startResize('nw', e)}
              className="absolute top-0 left-0 w-4 h-4 cursor-nwse-resize z-30"
            />
            <div
              onPointerDown={(e) => startResize('ne', e)}
              className="absolute top-0 right-0 w-4 h-4 cursor-nesw-resize z-30"
            />
            <div
              onPointerDown={(e) => startResize('sw', e)}
              className="absolute bottom-0 left-0 w-4 h-4 cursor-nesw-resize z-30"
            />
            <div
              onPointerDown={(e) => startResize('se', e)}
              className="absolute bottom-0 right-0 w-5 h-5 cursor-nwse-resize z-30 flex items-end justify-end p-1.5"
              title="Tarik untuk memperbesar / memperkecil tampilan"
            >
              <span className="w-2.5 h-2.5 border-r-2 border-b-2 border-white/45 rounded-br-[2px]" />
            </div>

            {/* Draggable Header */}
            <div
              onPointerDown={startMove}
              className={`shrink-0 flex items-start justify-between gap-3 cursor-grab active:cursor-grabbing ${
                isCompactWindow ? 'px-4 pt-3.5 pb-2' : 'px-6 pt-5 pb-3'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3
                    className={`font-extrabold text-white truncate ${
                      isCompactWindow ? 'text-base' : 'text-xl'
                    }`}
                  >
                    {videoCall.jobTitle}
                  </h3>
                  <span className="w-3 h-3 rounded-full bg-[#1EE648] shrink-0 shadow-[0_0_8px_rgba(30,230,72,0.7)]" />
                </div>
                <p className={`text-white/85 ${isCompactWindow ? 'text-xs' : 'text-sm'}`}>
                  Nomor Antrean #{videoCall.queueNumber}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {role === 'hrd' && videoCall.status === 'ringing' && !isCompactWindow && (
                  <button
                    type="button"
                    onClick={() => router.push('/dashboard/pelamar')}
                    className="px-2.5 py-1.5 rounded-lg bg-[#DF6A50] hover:bg-[#C8563D] text-[11px] font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3 h-3" />
                    Sisi Pelamar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsFullscreen(true)}
                  className="p-1.5 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Tampilkan Full Layar"
                  aria-label="Tampilkan Full Layar"
                >
                  <ExpandFourArrowsIcon className={isCompactWindow ? 'w-5 h-5' : 'w-6 h-6'} />
                </button>
              </div>
            </div>

            {/* Adaptive Participant Tiles */}
            <div
              className={`flex-1 min-h-0 grid gap-3 ${
                isStackWindow ? 'grid-cols-1 px-4' : 'grid-cols-2 px-6'
              }`}
            >
              {[remoteRole, selfRole].map((participant) => {
                const label = getParticipantLabel(participant);
                const hasLiveCamera = participant === selfRole && Boolean(selfCameraStream);

                return (
                  <div
                    key={participant}
                    className="relative rounded-[20px] border border-white/55 bg-[#232B33] flex flex-col items-center justify-center px-3 py-3 text-center overflow-hidden min-h-0"
                  >
                    {hasLiveCamera && selfCameraStream && (
                      <LiveCameraFeed stream={selfCameraStream} />
                    )}

                    {/* Top-right Status Badges (Mute / Off-cam; no pin badge in windowed popup) */}
                    {renderTopRightStatusBadges(participant, { showPin: false, compact: isCompactWindow })}

                    {hasLiveCamera ? (
                      <div className="absolute bottom-2.5 left-2.5 z-20 inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#232B33]/80 text-white shadow-sm">
                        <span className="font-bold text-xs leading-none">{label}</span>
                        <VoiceFrequencyDots bands={getParticipantVoiceBands(participant)} compact />
                      </div>
                    ) : (
                      <>
                        <ParticipantAvatar
                          sizePx={windowAvatarSize}
                          avatarUrl={getParticipantAvatar(participant)}
                          alt={label}
                          bands={getParticipantVoiceBands(participant)}
                          compactWave={windowAvatarSize < 74}
                        />

                        <div
                          className={`font-extrabold text-white leading-tight line-clamp-2 mt-2 ${
                            isCompactWindow ? 'text-xs' : 'text-base sm:text-lg'
                          }`}
                        >
                          {label}
                        </div>
                        {participant === remoteRole &&
                          role === 'hrd' &&
                          videoCall.status === 'ringing' && (
                            <div className="text-[11px] text-white/60 mt-0.5">Berdering...</div>
                          )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Control Pill */}
            <div
              className={`shrink-0 flex justify-center ${
                isCompactWindow ? 'py-3' : 'py-4'
              }`}
            >
              {renderControlPill(isCompactWindow)}
            </div>
          </div>
        )}

      {/* 3. Active Call — Fullscreen View (7.png & 9.png) */}
      {(videoCall.status === 'active' || (role === 'hrd' && videoCall.status === 'ringing')) &&
        isFullscreen && (
          <div className="animate-ios-backdrop fixed inset-0 z-[60] bg-[#232B33]/96 flex flex-col justify-between p-5 sm:p-8 text-white">
            {/* Fullscreen Top Header */}
            <div className="w-full max-w-6xl mx-auto flex items-start justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight truncate">
                    {videoCall.jobTitle}
                  </h2>
                  <span className="w-3.5 h-3.5 rounded-full bg-[#1EE648] shrink-0 shadow-[0_0_10px_rgba(30,230,72,0.7)]" />
                </div>
                <div className="flex items-center gap-3 flex-wrap mt-0.5">
                  <p className="text-sm sm:text-base text-white/85">
                    Nomor Antrean #{videoCall.queueNumber}
                  </p>
                  {role === 'hrd' && videoCall.status === 'ringing' && (
                    <span className="text-xs text-slate-300 bg-white/10 px-2.5 py-0.5 rounded-full">
                      Menunggu pelamar menerima panggilan...
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {role === 'hrd' && videoCall.status === 'ringing' && (
                  <button
                    type="button"
                    onClick={() => router.push('/dashboard/pelamar')}
                    className="px-3.5 py-2 rounded-xl bg-[#DF6A50] hover:bg-[#C8563D] text-xs font-bold text-white inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    Buka Sisi Pelamar untuk Terima
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setOpenPinMenuTarget(null);
                    setIsFullscreen(false);
                  }}
                  className="p-2 rounded-xl text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Kembali ke mode jendela pop-up"
                  aria-label="Kembali ke mode jendela pop-up"
                >
                  <CollapseFourArrowsIcon className="w-7 h-7" />
                </button>
              </div>
            </div>

            {/* Fullscreen Stage Area */}
            <div className="flex-1 min-h-0 w-full max-w-5xl mx-auto my-5 flex items-center justify-center animate-ios-modal">
              {stageMode === 'grid' ? (
                /* Side-by-Side Split View (crop_b3.png) */
                <div className="w-full h-full max-h-[540px] grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {[remoteRole, selfRole].map((participant) => {
                    const label = getParticipantLabel(participant);
                    const hasLiveCamera = participant === selfRole && Boolean(selfCameraStream);
                    return (
                      <div
                        key={participant}
                        className="group relative rounded-[24px] border border-white/60 bg-[#232B33] flex flex-col items-center justify-center p-6 text-center shadow-2xl"
                      >
                        {hasLiveCamera && selfCameraStream && (
                          <LiveCameraFeed stream={selfCameraStream} />
                        )}

                        {renderTopRightStatusBadges(participant)}

                        {hasLiveCamera ? (
                          <div className="absolute bottom-4 left-4 z-20 inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#232B33]/80 text-white shadow-sm">
                            <span className="text-sm font-bold leading-none">{label}</span>
                            <VoiceFrequencyDots
                              bands={getParticipantVoiceBands(participant)}
                              compact
                            />
                          </div>
                        ) : (
                          <>
                            <ParticipantAvatar
                              sizePx={136}
                              avatarUrl={getParticipantAvatar(participant)}
                              alt={label}
                              bands={getParticipantVoiceBands(participant)}
                            />

                            <div className="text-xl sm:text-2xl font-extrabold text-white mt-3">
                              {label}
                            </div>
                            {participant === remoteRole &&
                              role === 'hrd' &&
                              videoCall.status === 'ringing' && (
                                <div className="text-xs text-white/60 mt-1">Berdering...</div>
                              )}
                          </>
                        )}

                        {/* Hover Action Pill (ONLY renders on "Anda", includes Grid + Minimize + Pin) */}
                        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30">
                          {renderTileActionPill(participant)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Spotlight View with Overlapping PiP Card OR Minimized PiP Pill (crop_bl, crop_b2, crop_b4) */
                <div className="relative w-full max-w-4xl h-full max-h-[520px] flex items-center justify-center">
                  {/* Main Large Spotlight Tile */}
                  {(() => {
                    const mainHasLiveCamera =
                      mainParticipant === selfRole && Boolean(selfCameraStream);
                    return (
                      <div className="group relative w-full h-full rounded-[24px] border border-white/60 bg-[#232B33] flex flex-col items-center justify-center p-8 text-center shadow-2xl">
                        {mainHasLiveCamera && selfCameraStream && (
                          <LiveCameraFeed stream={selfCameraStream} />
                        )}

                        {renderTopRightStatusBadges(mainParticipant)}

                        {mainHasLiveCamera ? (
                          <>
                            <div className="absolute bottom-5 left-5 z-20 inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#232B33]/80 text-white shadow-sm">
                              <span className="text-sm font-bold leading-none">
                                {getParticipantLabel(mainParticipant)}
                              </span>
                              <VoiceFrequencyDots
                                bands={getParticipantVoiceBands(mainParticipant)}
                                compact
                              />
                            </div>
                            {/* Feature Navbar near bottom-center over live video — ONLY renders when mainParticipant === selfRole ("Anda") */}
                            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30">
                              {renderTileActionPill(mainParticipant)}
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="relative flex flex-col items-center justify-center">
                              <ParticipantAvatar
                                sizePx={148}
                                avatarUrl={getParticipantAvatar(mainParticipant)}
                                alt={getParticipantLabel(mainParticipant)}
                                bands={getParticipantVoiceBands(mainParticipant)}
                              />

                              {/* Feature Navbar centered over avatar — ONLY renders when mainParticipant === selfRole ("Anda") */}
                              <div className="absolute top-0 left-0 right-0 h-[148px] flex items-center justify-center z-30">
                                {renderTileActionPill(mainParticipant)}
                              </div>
                            </div>

                            <div className="text-2xl sm:text-3xl font-extrabold text-white mt-3">
                              {getParticipantLabel(mainParticipant)}
                            </div>
                            {mainParticipant === remoteRole &&
                              role === 'hrd' &&
                              videoCall.status === 'ringing' && (
                                <div className="text-xs text-white/60 mt-1">Berdering...</div>
                              )}
                          </>
                        )}
                      </div>
                    );
                  })()}

                  {/* Secondary PiP Card OR Minimized Pill (freely draggable anywhere in fullscreen) */}
                  {stageMode === 'minimized-pip' ? (
                    <div
                      ref={pipRef}
                      onPointerDown={startMovePip}
                      style={pipPos ? { left: `${pipPos.x}px`, top: `${pipPos.y}px` } : undefined}
                      className={`${
                        pipPos ? 'fixed z-[70]' : 'absolute -right-2 sm:-right-6 bottom-6 z-20'
                      } min-w-[180px] sm:min-w-[210px] px-4 py-2.5 rounded-full border border-white/65 bg-[#232B33] hover:bg-[#2B353F] text-white flex items-center justify-between gap-6 shadow-2xl transition-colors cursor-grab active:cursor-grabbing select-none`}
                      title="Tarik untuk memindahkan posisi, atau klik panah untuk memperluas"
                    >
                      <span className="text-sm font-bold truncate">
                        {getParticipantLabel(pipParticipant)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (!pipMovedRef.current) setStageMode('spotlight');
                        }}
                        className="p-0.5 rounded hover:bg-white/15 text-white/90 shrink-0 cursor-pointer"
                        title="Perluas kembali tampilan kamera kecil"
                        aria-label="Perluas kembali tampilan kamera kecil"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (() => {
                    const pipHasLiveCamera =
                      pipParticipant === selfRole && Boolean(selfCameraStream);
                    return (
                      <div
                        ref={pipRef}
                        onPointerDown={startMovePip}
                        style={pipPos ? { left: `${pipPos.x}px`, top: `${pipPos.y}px` } : undefined}
                        className={`group ${
                          pipPos ? 'fixed z-[70]' : 'absolute -right-2 sm:-right-8 -bottom-5 sm:-bottom-6 z-20'
                        } w-[195px] sm:w-[245px] h-[132px] sm:h-[158px] rounded-[18px] border border-white/65 bg-[#232B33] flex flex-col items-center justify-center px-3 py-3 text-center shadow-[0_18px_40px_rgba(0,0,0,0.45)] cursor-grab active:cursor-grabbing select-none`}
                        title="Tarik untuk memindahkan posisi"
                      >
                        {pipHasLiveCamera && selfCameraStream && (
                          <LiveCameraFeed stream={selfCameraStream} />
                        )}

                        {renderTopRightStatusBadges(pipParticipant, { compact: true })}

                        {pipHasLiveCamera ? (
                          <>
                            <div className="relative z-30">
                              {renderTileActionPill(pipParticipant)}
                            </div>
                            <div className="absolute bottom-2 left-2 z-20 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#232B33]/80 text-white shadow-sm">
                              <span className="text-[11px] font-bold leading-none">
                                {getParticipantLabel(pipParticipant)}
                              </span>
                              <VoiceFrequencyDots
                                bands={getParticipantVoiceBands(pipParticipant)}
                                compact
                              />
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="relative flex flex-col items-center justify-center">
                              <ParticipantAvatar
                                sizePx={62}
                                avatarUrl={getParticipantAvatar(pipParticipant)}
                                alt={getParticipantLabel(pipParticipant)}
                                bands={getParticipantVoiceBands(pipParticipant)}
                                compactWave
                              />

                              {/* Centered Floating 3-Button Action Pill on Hover (ONLY renders on "Anda") */}
                              <div className="absolute top-0 left-0 right-0 h-[62px] flex items-center justify-center z-30">
                                {renderTileActionPill(pipParticipant)}
                              </div>
                            </div>

                            <div className="text-xs sm:text-sm font-extrabold text-white truncate max-w-full mt-1.5">
                              {getParticipantLabel(pipParticipant)}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            {/* Fullscreen Bottom Control Pill */}
            <div className="shrink-0 flex justify-center pt-2">{renderControlPill(false)}</div>
          </div>
        )}
    </>
  );
}
