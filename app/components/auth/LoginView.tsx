'use client';

import { useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { JobfairLogoMark } from '@/app/components/ui/JobfairLogoMark';
import { AuthModal } from '@/app/components/auth/AuthModal';
import type { UserRole } from '@/app/types/jobfair';

function ApplicantGroupIcon({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left person */}
      <circle cx="17" cy="21" r="5.5" fill="currentColor" />
      <path
        d="M7 38C7 32.4772 11.4772 28 17 28C19.6 28 21.95 29 23.7 30.6C21.5 32.5 20 35.3 19.7 38.5H7V38Z"
        fill="currentColor"
      />
      {/* Right person */}
      <circle cx="47" cy="21" r="5.5" fill="currentColor" />
      <path
        d="M57 38.5H44.3C44 35.3 42.5 32.5 40.3 30.6C42.05 29 44.4 28 47 28C52.5228 28 57 32.4772 57 38V38.5Z"
        fill="currentColor"
      />
      {/* Center person */}
      <circle cx="32" cy="18" r="6.5" fill="currentColor" />
      <path
        d="M21 39C21 32.9249 25.9249 28 32 28C38.0751 28 43 32.9249 43 39V40.5H21V39Z"
        fill="currentColor"
      />
      {/* Bottom check badge */}
      <circle cx="32" cy="50" r="8.5" fill="currentColor" />
      <path
        d="M28.2 50.2L30.8 52.8L36 47.4"
        stroke="#CC3E5F"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HrdBuildingIcon({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Center office tower */}
      <rect x="24" y="10" width="16" height="26" rx="1.5" fill="currentColor" />
      <rect x="27" y="14" width="3" height="3" fill="#CC3E5F" />
      <rect x="34" y="14" width="3" height="3" fill="#CC3E5F" />
      <rect x="27" y="20" width="3" height="3" fill="#CC3E5F" />
      <rect x="34" y="20" width="3" height="3" fill="#CC3E5F" />
      <rect x="27" y="26" width="3" height="3" fill="#CC3E5F" />
      <rect x="34" y="26" width="3" height="3" fill="#CC3E5F" />
      {/* Side wings */}
      <rect x="13" y="20" width="9" height="14" rx="1" fill="currentColor" opacity="0.9" />
      <rect x="42" y="20" width="9" height="14" rx="1" fill="currentColor" opacity="0.9" />
      {/* Three HRD people foreground */}
      <circle cx="17" cy="40" r="4.5" fill="currentColor" />
      <path d="M9 54C9 49.5 12.6 46 17 46C21.4 46 25 49.5 25 54H9Z" fill="currentColor" />
      <circle cx="47" cy="40" r="4.5" fill="currentColor" />
      <path d="M39 54C39 49.5 42.6 46 47 46C51.4 46 55 49.5 55 54H39Z" fill="currentColor" />
      <circle cx="32" cy="44" r="5" fill="currentColor" />
      <path d="M23 58C23 53 27 49.5 32 49.5C37 49.5 41 53 41 58H23Z" fill="currentColor" />
    </svg>
  );
}

export function LoginView() {
  const [authModalRole, setAuthModalRole] = useState<UserRole | null>(null);

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col justify-center items-center p-4 sm:p-6 font-sans text-white">
      {/* Lightweight Static Twilight Sunset Cityscape Backdrop (zero runtime CSS blur filters) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 pointer-events-none"
        style={{
          background: [
            'radial-gradient(ellipse 26% 18% at 86% 58%, rgba(251, 191, 36, 0.34) 0%, transparent 72%)',
            'radial-gradient(ellipse 22% 14% at 12% 52%, rgba(251, 146, 60, 0.22) 0%, transparent 72%)',
            'radial-gradient(ellipse 10% 34% at 9% 96%, rgba(22, 28, 40, 0.68) 0%, transparent 78%)',
            'radial-gradient(ellipse 8% 26% at 22% 96%, rgba(30, 39, 56, 0.56) 0%, transparent 78%)',
            'radial-gradient(ellipse 11% 38% at 44% 98%, rgba(24, 32, 48, 0.62) 0%, transparent 78%)',
            'radial-gradient(ellipse 13% 30% at 76% 95%, rgba(34, 29, 48, 0.56) 0%, transparent 78%)',
            'radial-gradient(ellipse 10% 34% at 93% 96%, rgba(25, 31, 45, 0.66) 0%, transparent 78%)',
            'radial-gradient(circle at 82% 68%, rgba(255, 166, 77, 0.85) 0%, rgba(223, 106, 80, 0.45) 28%, transparent 58%)',
            'radial-gradient(circle at 18% 18%, rgba(105, 134, 179, 0.75) 0%, transparent 52%)',
            'linear-gradient(155deg, #2d3e57 0%, #3d4868 32%, #4a3f5c 58%, #202534 100%)',
          ].join(', '),
        }}
      />

      {/* Main Split Login Card */}
      <div className="max-w-5xl w-full rounded-[32px] border-2 border-white/90 shadow-2xl overflow-hidden grid md:grid-cols-12 animate-ios-modal">
        {/* Left Branding Panel (Dark Charcoal) */}
        <div className="md:col-span-5 bg-[#232B33] p-8 sm:p-10 text-white flex flex-col justify-between gap-10">
          <div>
            {/* Top White Badge */}
            <div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full shadow-sm mb-8">
              <JobfairLogoMark className="w-4 h-4 shrink-0" />
              <span className="text-xs font-extrabold tracking-tight text-[#C22B5B]">
                Platform Rekrutmen Anti-Ghosting
              </span>
            </div>

            {/* JOBFAIR Logo Title */}
            <div className="flex items-center gap-1.5 mb-5">
              <JobfairLogoMark className="w-11 h-13 sm:w-13 sm:h-15 shrink-0" />
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-wide text-white leading-none">
                OBFAIR
              </h1>
            </div>

            <p className="text-slate-200/90 text-sm leading-relaxed text-justify">
              Solusi modern pengganti portal loker konvensional. Gaji jelas, alasan penolakan
              wajib transparan, dan interview langsung via Live Chat &amp; Video Call.
            </p>
          </div>

          {/* Green Feature Checklist */}
          <div className="space-y-3 text-xs sm:text-[13px] text-slate-200">
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-full bg-[#3CD052] text-white flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 stroke-[3.5]" />
              </span>
              <span>Transparansi status &amp; alasan penolakan</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-full bg-[#3CD052] text-white flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 stroke-[3.5]" />
              </span>
              <span>Anti-spam chat &amp; verifikasi domain perusahaan</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-full bg-[#3CD052] text-white flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 stroke-[3.5]" />
              </span>
              <span>Simulasi dua arah Pekerja ↔ HRD real-time</span>
            </div>
          </div>
        </div>

        {/* Right Role Selection Panel (Coral -> Magenta Gradient) */}
        <div className="md:col-span-7 bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] p-8 sm:p-11 flex flex-col justify-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-wide text-white mb-2">
            SELAMAT DATANG
          </h2>
          <p className="text-white/90 text-xs sm:text-sm leading-relaxed mb-8 max-w-md">
            Pilih peran untuk masuk ke prototipe interaktif KerjaTransparan. Anda dapat berpindah
            peran kapan saja tanpa kehilangan data.
          </p>

          <div className="space-y-5">
            {/* Button: Masuk Sebagai Pelamar (Dark default -> Pure White on hover) */}
            <button
              type="button"
              onClick={() => setAuthModalRole('worker')}
              className="w-full group text-left px-6 py-5 rounded-[28px] border-2 border-[#232B33] text-[#232B33] bg-transparent hover:border-white hover:text-white hover:bg-white/10 focus-visible:border-white focus-visible:text-white focus-visible:outline-none transition-[color,background-color,border-color,transform] duration-200 ios-press cursor-pointer flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="shrink-0 text-[#232B33] group-hover:text-white group-focus-visible:text-white transition-colors duration-200">
                  <ApplicantGroupIcon className="w-12 h-12" />
                </div>
                <div>
                  <div className="font-extrabold text-base sm:text-lg leading-snug text-[#232B33] group-hover:text-white group-focus-visible:text-white transition-colors duration-200">
                    Masuk Sebagai Pelamar
                  </div>
                  <div className="text-xs mt-1 leading-relaxed text-[#232B33]/85 group-hover:text-white/95 group-focus-visible:text-white/95 transition-colors duration-200">
                    Cari lowongan transparan, pantau antrean, dan terima panggilan video
                  </div>
                </div>
              </div>
              <ChevronRight className="w-6 h-6 shrink-0 text-[#232B33] group-hover:text-white group-hover:translate-x-1 group-focus-visible:text-white transition-[color,transform] duration-200" />
            </button>

            {/* Button: Masuk Sebagai HRD (Dark default -> Pure White on hover) */}
            <button
              type="button"
              onClick={() => setAuthModalRole('hrd')}
              className="w-full group text-left px-6 py-5 rounded-[28px] border-2 border-[#232B33] text-[#232B33] bg-transparent hover:border-white hover:text-white hover:bg-white/10 focus-visible:border-white focus-visible:text-white focus-visible:outline-none transition-[color,background-color,border-color,transform] duration-200 ios-press cursor-pointer flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="shrink-0 text-[#232B33] group-hover:text-white group-focus-visible:text-white transition-colors duration-200">
                  <HrdBuildingIcon className="w-12 h-12" />
                </div>
                <div>
                  <div className="font-extrabold text-base sm:text-lg leading-snug text-[#232B33] group-hover:text-white group-focus-visible:text-white transition-colors duration-200">
                    Masuk Sebagai HRD
                  </div>
                  <div className="text-xs mt-1 leading-relaxed text-[#232B33]/85 group-hover:text-white/95 group-focus-visible:text-white/95 transition-colors duration-200">
                    Kelola lowongan, shortlist kandidat, kirim feedback penolakan &amp; video call
                  </div>
                </div>
              </div>
              <ChevronRight className="w-6 h-6 shrink-0 text-[#232B33] group-hover:text-white group-hover:translate-x-1 group-focus-visible:text-white transition-[color,transform] duration-200" />
            </button>
          </div>
        </div>
      </div>

      {/* Role-Specific Auth Modal (Masuk, Daftar, Lupa Password) with GPU-Only Dimming Backdrop */}
      {authModalRole && (
        <AuthModal role={authModalRole} onClose={() => setAuthModalRole(null)} />
      )}
    </div>
  );
}
