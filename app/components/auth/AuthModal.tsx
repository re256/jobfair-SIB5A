'use client';

import React, { useEffect, useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  X,
} from 'lucide-react';
import { JobfairLogoMark } from '@/app/components/ui/JobfairLogoMark';
import { useJobFair } from '@/app/components/context/JobFairContext';
import { isVerifiedCompanyEmail } from '@/app/lib/jobfair-data';
import type { UserRole } from '@/app/types/jobfair';

type AuthMode = 'login' | 'register' | 'forgot';
type ForgotStep = 'email' | 'reset' | 'done';

interface StoredAccount {
  role: UserRole;
  name: string;
  email: string;
  password: string;
}

interface AuthModalProps {
  role: UserRole;
  onClose: () => void;
}

const STORAGE_KEY = 'jobfair_registered_accounts_v1';

const MODAL_GRADIENT_BORDER: React.CSSProperties = {
  border: '2px solid transparent',
  backgroundImage:
    'linear-gradient(#232B33, #232B33), linear-gradient(135deg, #DF6A50, #CC3E5F, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

const INPUT_FOCUS_BORDER: React.CSSProperties = {
  border: '1.5px solid transparent',
  backgroundColor: '#232B33',
  backgroundImage:
    'linear-gradient(#232B33, #232B33), linear-gradient(90deg, #DF6A50, #CC3E5F, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

const INPUT_IDLE_BORDER: React.CSSProperties = {
  border: '1.5px solid #6B7280',
  backgroundColor: '#232B33',
};

function readStoredAccounts(): StoredAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function writeStoredAccounts(accounts: StoredAccount[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

function GoogleIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.86-3c-.98.66-2.23 1.06-3.42 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
    </svg>
  );
}

function AppleIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="#000000" className={className} aria-hidden="true">
      <path d="M16.365 12.668c-.019-2.025 1.654-3.001 1.729-3.048-.946-1.383-2.415-1.572-2.931-1.594-1.233-.125-2.43.738-3.059.738-.641 0-1.608-.725-2.65-.705-1.341.02-2.596.797-3.284 2.002-1.419 2.456-.361 6.077 1.001 8.065.679.974 1.473 2.062 2.513 2.023 1.016-.04 1.396-.648 2.623-.648 1.216 0 1.568.648 2.627.625 1.089-.017 1.775-.979 2.434-1.961.787-1.132 1.104-2.248 1.118-2.305-.026-.011-2.103-.804-2.121-3.192zm-2.01-5.94c.546-.681.918-1.608.814-2.55-.789.035-1.776.544-2.342 1.209-.5.581-.948 1.539-.832 2.444.887.067 1.797-.443 2.36-1.103z" />
    </svg>
  );
}

interface NotchedInputProps {
  label: string;
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  maxLength?: number;
}

function NotchedInput({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  maxLength,
}: NotchedInputProps) {
  const inputId = useId();
  const [focused, setFocused] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="relative pt-1">
      <div
        style={focused ? INPUT_FOCUS_BORDER : INPUT_IDLE_BORDER}
        className="relative rounded-[12px] transition-colors duration-150"
      >
        <label
          htmlFor={inputId}
          className={`absolute -top-2.5 left-3.5 z-10 px-1.5 bg-[#232B33] text-[11px] font-medium leading-none transition-colors select-none pointer-events-none ${
            focused ? 'text-white' : 'text-slate-400'
          }`}
        >
          {label}
        </label>
        <input
          id={inputId}
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
          className={`auth-dark-input w-full bg-[#232B33] text-white text-sm font-sans placeholder:text-slate-500/80 px-4 py-3 rounded-[10.5px] focus:outline-none ${
            isPassword ? 'pr-11' : ''
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
            aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  );
}

export function AuthModal({ role, onClose }: AuthModalProps) {
  const router = useRouter();
  const { setHrdOnline, setWorkerProfile, setHrdCompany, showToast } = useJobFair();

  const isHrd = role === 'hrd';
  const [mode, setMode] = useState<AuthMode>('login');
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');

  // Register Form State
  const [regName, setRegName] = useState<string>('');
  const [regEmail, setRegEmail] = useState<string>('');
  const [regPassword, setRegPassword] = useState<string>('');
  const [regConfirmPassword, setRegConfirmPassword] = useState<string>('');

  // Forgot Password State
  const [forgotStep, setForgotStep] = useState<ForgotStep>('email');
  const [forgotIdentifier, setForgotIdentifier] = useState<string>('');
  const [otpCode, setOtpCode] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmNewPassword, setConfirmNewPassword] = useState<string>('');
  const [generatedOtp, setGeneratedOtp] = useState<string>('123456');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const switchMode = (nextMode: AuthMode) => {
    setErrorMsg('');
    if (nextMode === 'forgot') {
      setForgotStep('email');
      setForgotIdentifier(loginIdentifier);
      setOtpCode('');
      setNewPassword('');
      setConfirmNewPassword('');
    }
    setMode(nextMode);
  };

  const navigateToDashboard = (welcomeName?: string) => {
    if (isHrd) {
      setHrdOnline(true);
      showToast(
        welcomeName
          ? `Selamat datang kembali, ${welcomeName}!`
          : 'Berhasil masuk ke Dashboard Perusahaan.',
        'success'
      );
      router.push('/dashboard/hrd');
    } else {
      showToast(
        welcomeName
          ? `Selamat datang kembali, ${welcomeName}!`
          : 'Berhasil masuk ke Dashboard Pelamar.',
        'success'
      );
      router.push('/dashboard/pelamar');
    }
    onClose();
  };

  const handleLoginSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    const idTrim = loginIdentifier.trim();
    if (!idTrim) {
      setErrorMsg(
        isHrd
          ? 'Masukkan email perusahaan Anda terlebih dahulu.'
          : 'Masukkan email atau nama akun Anda terlebih dahulu.'
      );
      return;
    }
    if (!loginPassword.trim()) {
      setErrorMsg('Masukkan password Anda terlebih dahulu.');
      return;
    }

    const accounts = readStoredAccounts();
    const matched = accounts.find(
      (acc) =>
        acc.role === role &&
        (acc.email.toLowerCase() === idTrim.toLowerCase() ||
          acc.name.toLowerCase() === idTrim.toLowerCase())
    );

    if (matched) {
      if (matched.password !== loginPassword) {
        setErrorMsg('Password yang Anda masukkan tidak sesuai. Coba lagi atau gunakan Lupa password.');
        return;
      }
      if (isHrd) {
        setHrdCompany((prev) => ({ ...prev, name: matched.name, email: matched.email }));
      } else {
        setWorkerProfile((prev) => ({ ...prev, name: matched.name, email: matched.email }));
      }
      navigateToDashboard(matched.name);
      return;
    }

    // Prototype quick-access login for demo accounts
    if (isHrd && idTrim.includes('@')) {
      setHrdCompany((prev) => ({ ...prev, email: idTrim }));
    } else if (!isHrd && idTrim.includes('@')) {
      setWorkerProfile((prev) => ({ ...prev, email: idTrim }));
    }
    navigateToDashboard();
  };

  const handleRegisterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    const nameTrim = regName.trim();
    const emailTrim = regEmail.trim();

    if (!nameTrim) {
      setErrorMsg(
        isHrd ? 'Nama perusahaan wajib diisi.' : 'Nama lengkap wajib diisi.'
      );
      return;
    }
    if (!emailTrim || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      setErrorMsg('Masukkan alamat email yang valid.');
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg('Password minimal terdiri dari 6 karakter.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }

    const accounts = readStoredAccounts();
    const duplicate = accounts.some(
      (acc) => acc.role === role && acc.email.toLowerCase() === emailTrim.toLowerCase()
    );
    if (duplicate) {
      setErrorMsg('Email ini sudah terdaftar. Silakan masuk atau gunakan Lupa password.');
      return;
    }

    const updated: StoredAccount[] = [
      ...accounts,
      { role, name: nameTrim, email: emailTrim, password: regPassword },
    ];
    writeStoredAccounts(updated);

    if (isHrd) {
      setHrdCompany((prev) => ({ ...prev, name: nameTrim, email: emailTrim }));
    } else {
      setWorkerProfile((prev) => ({ ...prev, name: nameTrim, email: emailTrim }));
    }

    showToast(
      isHrd
        ? `Akun perusahaan ${nameTrim} berhasil didaftarkan!`
        : `Akun pelamar ${nameTrim} berhasil didaftarkan!`,
      'success'
    );
    if (isHrd) {
      setHrdOnline(true);
      router.push('/dashboard/hrd');
    } else {
      router.push('/dashboard/pelamar');
    }
    onClose();
  };

  const handleForgotEmailSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    const idTrim = forgotIdentifier.trim();
    if (!idTrim) {
      setErrorMsg(
        isHrd
          ? 'Masukkan email perusahaan yang terdaftar.'
          : 'Masukkan email atau nama akun Anda.'
      );
      return;
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setForgotStep('reset');
    showToast(`Kode verifikasi reset password: ${code} (simulasi OTP)`, 'info');
  };

  const handleForgotResetSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    if (otpCode.trim() !== generatedOtp) {
      setErrorMsg(`Kode verifikasi tidak valid. Gunakan kode OTP: ${generatedOtp}`);
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('Password baru minimal terdiri dari 6 karakter.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('Konfirmasi password baru tidak cocok.');
      return;
    }

    // Update stored account password if registered
    const idLower = forgotIdentifier.trim().toLowerCase();
    const accounts = readStoredAccounts();
    const updated = accounts.map((acc) => {
      if (
        acc.role === role &&
        (acc.email.toLowerCase() === idLower || acc.name.toLowerCase() === idLower)
      ) {
        return { ...acc, password: newPassword };
      }
      return acc;
    });
    writeStoredAccounts(updated);

    setLoginIdentifier(forgotIdentifier.trim());
    setLoginPassword('');
    setForgotStep('done');
  };

  const handleSocialLogin = (provider: 'Google' | 'Apple') => {
    if (isHrd) {
      setHrdOnline(true);
      showToast(`Masuk sebagai Perusahaan dengan ${provider}.`, 'success');
      router.push('/dashboard/hrd');
    } else {
      showToast(`Masuk sebagai Pelamar dengan ${provider}.`, 'success');
      router.push('/dashboard/pelamar');
    }
    onClose();
  };

  const isCompanyDomainVerified = regEmail.trim() ? isVerifiedCompanyEmail(regEmail.trim()) : false;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4 sm:p-6 font-sans animate-ios-backdrop"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={MODAL_GRADIENT_BORDER}
        className="relative w-full max-w-[430px] min-h-[600px] max-h-[92vh] overflow-y-auto modal-scroll-dark rounded-[30px] px-7 sm:px-9 py-8 text-white shadow-2xl flex flex-col animate-ios-modal"
      >
        {/* Top Row: Optional Back Button (Forgot mode) + Subtle Close Button */}
        {mode === 'forgot' && forgotStep !== 'done' && (
          <button
            type="button"
            onClick={() => {
              setErrorMsg('');
              if (forgotStep === 'reset') {
                setForgotStep('email');
              } else {
                switchMode('login');
              }
            }}
            className="absolute top-5 left-5 p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors ios-press cursor-pointer"
            aria-label="Kembali"
            title="Kembali"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors ios-press cursor-pointer"
          aria-label="Tutup pop-up login"
          title="Tutup"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Centered Coral J Brand Mark (Exact match to reference design) */}
        <div className="flex justify-center mb-4">
          <JobfairLogoMark className="w-9 h-10" />
        </div>

        {/* ================================================================
            MODE 1: MASUK (LOGIN) — Matches reference image pixel-for-pixel
           ================================================================ */}
        {mode === 'login' && (
          <div key="auth-login" className="flex-1 flex flex-col justify-between animate-ios-tab">
            <div>
              <div className="text-center mb-6">
                <h2 className="text-2xl sm:text-[28px] font-extrabold text-white leading-tight tracking-tight">
                  Masuk ke
                  <br />
                  {isHrd ? 'akun Perusahaan' : 'akun kamu'}
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-300 mt-2.5 leading-relaxed">
                  {isHrd
                    ? 'Haloo, selamat datang kembali di portal perusahaan'
                    : 'Haloo, selamat datang kembali ke akun kamu'}
                </p>
              </div>

              {errorMsg && (
                <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <NotchedInput
                  label={isHrd ? 'Email Perusahaan' : 'Email atau Nama Akun'}
                  type={isHrd ? 'email' : 'text'}
                  value={loginIdentifier}
                  onChange={setLoginIdentifier}
                  placeholder={isHrd ? 'hrd@perusahaan.co.id' : 'budi@email.com'}
                  autoComplete="username"
                />

                <div>
                  <NotchedInput
                    label="Password"
                    type="password"
                    value={loginPassword}
                    onChange={setLoginPassword}
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  <div className="flex justify-end mt-2">
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs text-slate-300 hover:text-[#DF6A50] transition-colors cursor-pointer"
                    >
                      Lupa password
                    </button>
                  </div>
                </div>

                <div className="pt-1 flex justify-center">
                  <button
                    type="submit"
                    className="w-48 py-2.5 rounded-[10px] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] hover:brightness-110 text-white font-bold text-sm shadow-lg shadow-[#CC3E5F]/25 transition-[filter,transform] duration-150 ios-press cursor-pointer"
                  >
                    Masuk
                  </button>
                </div>
              </form>
            </div>

            <div>
              {/* Divider: Atau masuk dengan */}
              <div className="flex items-center gap-3 my-5">
                <span className="h-px flex-1 bg-slate-500/60" />
                <span className="text-xs text-slate-400 shrink-0">Atau masuk dengan</span>
                <span className="h-px flex-1 bg-slate-500/60" />
              </div>

              {/* Social Buttons: Google & Apple */}
              <div className="flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => handleSocialLogin('Google')}
                  className="w-12 h-12 rounded-xl bg-white hover:bg-slate-100 flex items-center justify-center shadow-md transition-[background-color,transform] duration-150 hover:scale-105 ios-press cursor-pointer"
                  title="Masuk dengan Google"
                  aria-label="Masuk dengan Google"
                >
                  <GoogleIcon className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialLogin('Apple')}
                  className="w-12 h-12 rounded-xl bg-white hover:bg-slate-100 flex items-center justify-center shadow-md transition-[background-color,transform] duration-150 hover:scale-105 ios-press cursor-pointer"
                  title="Masuk dengan Apple"
                  aria-label="Masuk dengan Apple"
                >
                  <AppleIcon className="w-6 h-6" />
                </button>
              </div>

              {/* Register Link */}
              <p className="text-center text-xs text-slate-400 mt-6">
                Belum punya akun?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-bold text-[#DF6A50] hover:text-[#f18871] hover:underline transition-colors cursor-pointer"
                >
                  Daftar sekarang
                </button>
              </p>
            </div>
          </div>
        )}

        {/* ================================================================
            MODE 2: DAFTAR AKUN (REGISTER) — Tailored for Pelamar / Perusahaan
           ================================================================ */}
        {mode === 'register' && (
          <div key="auth-register" className="flex-1 flex flex-col justify-between animate-ios-tab">
            <div>
              <div className="text-center mb-5">
                <h2 className="text-2xl sm:text-[26px] font-extrabold text-white leading-tight tracking-tight">
                  Daftar akun
                  <br />
                  {isHrd ? 'Perusahaan' : 'Pelamar'}
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-300 mt-2 leading-relaxed">
                  {isHrd
                    ? 'Buat akun perusahaan untuk memposting lowongan & wawancara kandidat'
                    : 'Buat akun pelamar untuk mencari lowongan transparan & anti-ghosting'}
                </p>
              </div>

              {errorMsg && (
                <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <NotchedInput
                  label={isHrd ? 'Nama Perusahaan' : 'Nama Lengkap'}
                  type="text"
                  value={regName}
                  onChange={setRegName}
                  placeholder={isHrd ? 'PT Nusantara Digital Kreatif' : 'Budi Santoso'}
                  autoComplete="name"
                />

              <div>
                <NotchedInput
                  label={isHrd ? 'Email Perusahaan' : 'Email'}
                  type="email"
                  value={regEmail}
                  onChange={setRegEmail}
                  placeholder={isHrd ? 'hrd@perusahaan.co.id' : 'budi@email.com'}
                  autoComplete="email"
                />
                {isHrd && regEmail.includes('@') && (
                  <p
                    className={`mt-1.5 text-[11px] flex items-center gap-1.5 ${
                      isCompanyDomainVerified ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isCompanyDomainVerified
                        ? 'Domain resmi terdeteksi — akun akan mendapat badge Verified'
                        : 'Gunakan email domain perusahaan agar otomatis Verified'}
                    </span>
                  </p>
                )}
              </div>

              <NotchedInput
                label="Password"
                type="password"
                value={regPassword}
                onChange={setRegPassword}
                placeholder="Minimal 6 karakter"
                autoComplete="new-password"
              />

              <NotchedInput
                label="Konfirmasi Password"
                type="password"
                value={regConfirmPassword}
                onChange={setRegConfirmPassword}
                placeholder="Ulangi password"
                autoComplete="new-password"
              />

              <div className="pt-2 flex justify-center">
                <button
                  type="submit"
                  className="w-48 py-2.5 rounded-[10px] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] hover:brightness-110 text-white font-bold text-sm shadow-lg shadow-[#CC3E5F]/25 transition-[filter,transform] duration-150 ios-press cursor-pointer"
                >
                  Daftar
                </button>
              </div>
              </form>
            </div>

            <p className="text-center text-xs text-slate-400 mt-5">
              Sudah punya akun?{' '}
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="font-bold text-[#DF6A50] hover:text-[#f18871] hover:underline transition-colors cursor-pointer"
              >
                Masuk
              </button>
            </p>
          </div>
        )}

        {/* ================================================================
            MODE 3: LUPA PASSWORD — Same popup size as Login (3-step flow)
           ================================================================ */}
        {mode === 'forgot' && (
          <div
            key={`auth-forgot-${forgotStep}`}
            className="flex-1 flex flex-col justify-between animate-ios-tab"
          >
            {forgotStep === 'email' && (
              <>
                <div className="flex-1 flex flex-col justify-center">
                  <div className="text-center mb-7">
                    <h2 className="text-2xl sm:text-[28px] font-extrabold text-white leading-tight tracking-tight">
                      Lupa Password
                    </h2>
                    <p className="text-xs sm:text-[13px] text-slate-300 mt-2.5 leading-relaxed">
                      {isHrd
                        ? 'Masukkan email perusahaan kamu untuk menerima kode verifikasi reset password'
                        : 'Masukkan email atau nama akun kamu untuk menerima kode verifikasi reset password'}
                    </p>
                  </div>

                  {errorMsg && (
                    <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <form onSubmit={handleForgotEmailSubmit} className="space-y-6">
                    <NotchedInput
                      label={isHrd ? 'Email Perusahaan' : 'Email atau Nama Akun'}
                      type={isHrd ? 'email' : 'text'}
                      value={forgotIdentifier}
                      onChange={setForgotIdentifier}
                      placeholder={isHrd ? 'hrd@perusahaan.co.id' : 'budi@email.com'}
                      autoComplete="username"
                    />

                    <div className="flex justify-center">
                      <button
                        type="submit"
                        className="w-56 py-2.5 rounded-[10px] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] hover:brightness-110 text-white font-bold text-sm shadow-lg shadow-[#CC3E5F]/25 transition-[filter,transform] duration-150 ios-press cursor-pointer"
                      >
                        Kirim Kode Verifikasi
                      </button>
                    </div>
                  </form>
                </div>

                <p className="text-center text-xs text-slate-400 mt-6">
                  Ingat password kamu?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-bold text-[#DF6A50] hover:text-[#f18871] hover:underline transition-colors cursor-pointer"
                  >
                    Kembali ke Masuk
                  </button>
                </p>
              </>
            )}

            {forgotStep === 'reset' && (
              <>
                <div className="flex-1 flex flex-col justify-center">
                  <div className="text-center mb-5">
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-white leading-tight tracking-tight">
                      Atur Password Baru
                    </h2>
                    <p className="text-xs sm:text-[13px] text-slate-300 mt-2 leading-relaxed">
                      Kode verifikasi telah dikirim ke{' '}
                      <span className="font-semibold text-white">{forgotIdentifier}</span>
                    </p>
                    <p className="text-[11px] text-[#DF6A50] font-semibold mt-1">
                      Kode simulasi OTP: {generatedOtp}
                    </p>
                  </div>

                  {errorMsg && (
                    <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-500/15 border border-red-400/40 text-red-200 text-xs flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <form onSubmit={handleForgotResetSubmit} className="space-y-4">
                    <NotchedInput
                      label="Kode Verifikasi (6 Digit)"
                      type="text"
                      value={otpCode}
                      onChange={setOtpCode}
                      placeholder={generatedOtp}
                      maxLength={6}
                    />

                    <NotchedInput
                      label="Password Baru"
                      type="password"
                      value={newPassword}
                      onChange={setNewPassword}
                      placeholder="Minimal 6 karakter"
                      autoComplete="new-password"
                    />

                    <NotchedInput
                      label="Konfirmasi Password Baru"
                      type="password"
                      value={confirmNewPassword}
                      onChange={setConfirmNewPassword}
                      placeholder="Ulangi password baru"
                      autoComplete="new-password"
                    />

                    <div className="pt-2 flex justify-center">
                      <button
                        type="submit"
                        className="w-56 py-2.5 rounded-[10px] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] hover:brightness-110 text-white font-bold text-sm shadow-lg shadow-[#CC3E5F]/25 transition-[filter,transform] duration-150 ios-press cursor-pointer"
                      >
                        Simpan Password Baru
                      </button>
                    </div>
                  </form>
                </div>

                <p className="text-center text-xs text-slate-400 mt-5">
                  Ingin kembali?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-bold text-[#DF6A50] hover:text-[#f18871] hover:underline transition-colors cursor-pointer"
                  >
                    Kembali ke Masuk
                  </button>
                </p>
              </>
            )}

            {forgotStep === 'done' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-2">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#DF6A50] to-[#B5186B] text-white flex items-center justify-center mx-auto mb-5 shadow-[0_10px_28px_rgba(204,62,95,0.4)]">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h2 className="text-2xl font-extrabold text-white leading-tight">
                  Password Diperbarui!
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-300 mt-2.5 mb-7 max-w-[300px] leading-relaxed">
                  Password akun kamu berhasil diubah. Silakan masuk kembali menggunakan password
                  barumu.
                </p>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="w-52 py-2.5 rounded-[10px] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] hover:brightness-110 text-white font-bold text-sm shadow-lg shadow-[#CC3E5F]/25 transition-[filter,transform] duration-150 ios-press cursor-pointer"
                >
                  Masuk Sekarang
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
