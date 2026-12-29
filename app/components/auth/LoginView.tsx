'use client';

import { useState } from 'react';
import { Building2, ChevronRight, UserCheck } from 'lucide-react';
import { JobfairLogoMark } from '@/app/components/ui/JobfairLogoMark';
import { AuthModal } from '@/app/components/auth/AuthModal';
import type { UserRole } from '@/app/types/jobfair';

interface AuthModalState {
  role: UserRole;
  initialMode: 'login' | 'register';
}

export function LoginView() {
  const [authModal, setAuthModal] = useState<AuthModalState | null>(null);

  const openModal = (role: UserRole, initialMode: 'login' | 'register' = 'login') => {
    setAuthModal({ role, initialMode });
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col justify-center items-center p-4 sm:p-6 font-sans bg-[#F1F5F9] text-[#232B33]">
      {/* Subtle Architectural Dot-Grid Canvas */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(35, 43, 51, 0.085) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Main Split Login Card (Compact & proportional at 100% desktop zoom) */}
      <div className="max-w-[820px] w-full rounded-[22px] border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.11)] overflow-hidden grid md:grid-cols-12 bg-white animate-ios-modal">
        {/* Left Branding Panel (Dark Charcoal + Subtle Pre-Blurred Sunset Cityscape Texture) */}
        <div className="relative md:col-span-5 bg-[#1E252D] p-6 sm:p-8 text-white flex flex-col justify-between gap-8 overflow-hidden">
          {/* Cropped & Pre-Blurred Sunset Photo as Soft Editorial Background Texture */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center opacity-30 pointer-events-none"
            style={{ backgroundImage: "url('/images/login-sunset-bg.jpg')" }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#1E252D]/85 pointer-events-none"
          />

          <div className="relative z-10">
            {/* Editorial Eyebrow */}
            <div className="inline-flex items-center gap-2 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#DF6A50]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#F3A593]">
                Platform Rekrutmen Anti-Ghosting
              </span>
            </div>

            {/* Tightly-Kerned JOBFAIR Wordmark */}
            <div className="flex items-center mb-3.5">
              <JobfairLogoMark className="w-8 h-9 sm:w-9 sm:h-10 shrink-0" />
              <h1 className="-ml-0.5 text-[30px] sm:text-[34px] font-extrabold tracking-tight text-white leading-none">
                OBFAIR
              </h1>
            </div>

            <p className="text-slate-300 text-xs sm:text-[13px] leading-relaxed text-left">
              Solusi modern pengganti portal loker konvensional. Gaji jelas, alasan penolakan
              wajib transparan, dan interview langsung via Live Chat &amp; Video Call.
            </p>
          </div>

          {/* Clean Typographic Footer Pillars */}
          <div className="relative z-10 pt-4 border-t border-white/15">
            <p className="text-[10px] font-semibold tracking-wide text-slate-300">
              Gaji Terbuka <span className="text-[#DF6A50] mx-1">•</span> Feedback Wajib{' '}
              <span className="text-[#DF6A50] mx-1">•</span> Interview Langsung
            </p>
          </div>
        </div>

        {/* Right Role Selection Panel (Clean Off-White #FAFAFA + High-Contrast Dark Typography) */}
        <div className="md:col-span-7 bg-[#FAFAFA] p-6 sm:p-8 flex flex-col justify-between">
          <div className="my-auto">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.12em] text-[#DF6A50] mb-1.5">
              Akses Portal
            </span>
            <h2 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#232B33] leading-tight mb-2">
              Selamat Datang
            </h2>
            <p className="text-slate-500 text-xs sm:text-[13px] leading-relaxed mb-5 max-w-sm">
              Pilih peran Anda untuk masuk ke platform JOBFAIR. Temukan lowongan transparan atau
              kelola rekrutmen kandidat secara langsung.
            </p>

            <div className="space-y-3">
              {/* Role Card: Pelamar */}
              <button
                type="button"
                onClick={() => openModal('worker', 'login')}
                className="w-full group text-left px-4 py-3.5 sm:px-5 sm:py-4 rounded-xl border border-slate-200/90 bg-white shadow-xs hover:border-[#DF6A50] hover:shadow-md focus-visible:border-[#DF6A50] focus-visible:ring-2 focus-visible:ring-[#DF6A50]/25 focus-visible:outline-none transition-[border-color,box-shadow,transform] duration-200 ios-press cursor-pointer flex items-center justify-between gap-3.5"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#232B33] text-white group-hover:bg-[#DF6A50] group-focus-visible:bg-[#DF6A50] flex items-center justify-center shrink-0 transition-colors duration-200">
                    <UserCheck className="w-[18px] h-[18px] stroke-[2.2]" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm sm:text-[15px] leading-snug text-[#232B33] group-hover:text-[#DF6A50] transition-colors duration-200">
                      Masuk Sebagai Pelamar
                    </div>
                    <div className="text-[11.5px] mt-0.5 leading-relaxed text-slate-500">
                      Cari lowongan transparan, pantau antrean, dan terima panggilan video
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-[#DF6A50] group-hover:translate-x-1 transition-[color,transform] duration-200" />
              </button>

              {/* Role Card: Perusahaan (HRD) */}
              <button
                type="button"
                onClick={() => openModal('hrd', 'login')}
                className="w-full group text-left px-4 py-3.5 sm:px-5 sm:py-4 rounded-xl border border-slate-200/90 bg-white shadow-xs hover:border-[#DF6A50] hover:shadow-md focus-visible:border-[#DF6A50] focus-visible:ring-2 focus-visible:ring-[#DF6A50]/25 focus-visible:outline-none transition-[border-color,box-shadow,transform] duration-200 ios-press cursor-pointer flex items-center justify-between gap-3.5"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#232B33] text-white group-hover:bg-[#DF6A50] group-focus-visible:bg-[#DF6A50] flex items-center justify-center shrink-0 transition-colors duration-200">
                    <Building2 className="w-[18px] h-[18px] stroke-[2.2]" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm sm:text-[15px] leading-snug text-[#232B33] group-hover:text-[#DF6A50] transition-colors duration-200">
                      Masuk Sebagai Perusahaan (HRD)
                    </div>
                    <div className="text-[11.5px] mt-0.5 leading-relaxed text-slate-500">
                      Kelola lowongan, shortlist kandidat, kirim feedback penolakan &amp; video call
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-[#DF6A50] group-hover:translate-x-1 transition-[color,transform] duration-200" />
              </button>
            </div>
          </div>

          {/* Bottom Direct Register Navigation */}
          <div className="pt-4 mt-5 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-500">
            <span>Belum punya akun JOBFAIR?</span>
            <div className="flex items-center gap-1.5 font-bold">
              <button
                type="button"
                onClick={() => openModal('worker', 'register')}
                className="text-[#DF6A50] hover:text-[#C8563D] hover:underline transition-colors cursor-pointer"
              >
                Daftar Pelamar
              </button>
              <span className="text-slate-300 font-normal">•</span>
              <button
                type="button"
                onClick={() => openModal('hrd', 'register')}
                className="text-[#DF6A50] hover:text-[#C8563D] hover:underline transition-colors cursor-pointer"
              >
                Daftar Perusahaan
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Role-Specific Auth Modal (Masuk, Daftar, Lupa Password) with GPU-Only Dimming Backdrop */}
      {authModal && (
        <AuthModal
          role={authModal.role}
          initialMode={authModal.initialMode}
          onClose={() => setAuthModal(null)}
        />
      )}
    </div>
  );
}
