'use client';

import React, { useState } from 'react';
import {
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  FileText,
  Hourglass,
  Lock,
  MessagesSquare,
  Send,
  XCircle,
} from 'lucide-react';
import type { Application, Company, Job } from '@/app/types/jobfair';
import { VerifiedBadge } from '@/app/components/ui/VerifiedBadge';

interface WorkerApplicationsProps {
  applications: Application[];
  getJobById: (id: string) => Job | undefined;
  getCompanyById: (id: string) => Company;
  hrdOnline: boolean;
  hrdCompanyId: string;
  onSendMessage: (appId: string, text: string) => void;
}

const CARD_LIGHT_BORDER: React.CSSProperties = {
  border: '1.5px solid transparent',
  backgroundImage:
    'linear-gradient(#ffffff, #ffffff), linear-gradient(90deg, #DF6A50, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

const CARD_DARK_BORDER: React.CSSProperties = {
  border: '1.5px solid transparent',
  backgroundImage:
    'linear-gradient(#232B33, #232B33), linear-gradient(90deg, #DF6A50, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

const CHAT_INPUT_BORDER: React.CSSProperties = {
  border: '1.5px solid transparent',
  backgroundImage:
    'linear-gradient(#232B33, #232B33), linear-gradient(90deg, #DF6A50, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

export function WorkerApplications({
  applications,
  getJobById,
  getCompanyById,
  hrdOnline,
  hrdCompanyId,
  onSendMessage,
}: WorkerApplicationsProps) {
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [hoveredAppId, setHoveredAppId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState<string>('');

  const selectedApp = selectedAppId
    ? applications.find((a) => a.id === selectedAppId) ?? null
    : null;
  const selectedJob = selectedApp ? getJobById(selectedApp.jobId) : undefined;
  const selectedCompany = selectedJob ? getCompanyById(selectedJob.companyId) : undefined;

  const canWorkerChat = Boolean(
    selectedApp &&
      (selectedApp.hrdHasMessaged ||
        selectedApp.status === 'Shortlist' ||
        selectedApp.status === 'Diterima')
  );

  const isSelectedHrdOnline = selectedCompany?.id === hrdCompanyId ? hrdOnline : false;

  const handleSend = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedApp || !chatInput.trim() || !canWorkerChat) return;
    onSendMessage(selectedApp.id, chatInput);
    setChatInput('');
  };

  if (applications.length === 0) {
    return (
      <div className="bg-slate-50 rounded-3xl border border-slate-200 p-12 text-center">
        <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <h3 className="font-bold text-[#232B33] text-lg">Belum Ada Lamaran</h3>
        <p className="text-sm text-slate-500 mt-1">
          Mulai lamar pekerjaan di halaman Home untuk memantau status dan antrean Anda di sini.
        </p>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Riwayat Lamaran (Matching Canva 9.png & 10.png) */}
      <div className="lg:col-span-5">
        <h2 className="font-extrabold text-[#232B33] text-2xl mb-4">Riwayat Lamaran</h2>

        <div className="h-[490px] overflow-y-scroll pl-3 pr-0.5 modal-scroll-inner [direction:rtl]">
          <div className="[direction:ltr] space-y-3.5">
          {applications.map((app) => {
            const job = getJobById(app.jobId);
            const company = job ? getCompanyById(job.companyId) : undefined;
            const isSelected = selectedApp?.id === app.id;
            const isHovered = hoveredAppId === app.id;
            const isDark = isSelected || isHovered;

            const step2Reached =
              app.hrdHasMessaged ||
              app.status === 'Shortlist' ||
              app.status === 'Diterima' ||
              app.status === 'Ditolak';
            const isAccepted = app.status === 'Diterima';
            const isRejected = app.status === 'Ditolak';

            const circleBg = isDark ? 'bg-white' : 'bg-[#232B33]';

            return (
              <div
                key={app.id}
                onMouseEnter={() => setHoveredAppId(app.id)}
                onMouseLeave={() => setHoveredAppId((curr) => (curr === app.id ? null : curr))}
                onClick={() => setSelectedAppId(app.id)}
                style={isDark ? CARD_DARK_BORDER : CARD_LIGHT_BORDER}
                className="rounded-[18px] px-4 py-3.5 cursor-pointer transition-all duration-200 ios-press"
              >
                <div className="flex items-center justify-between gap-3">
                  {/* Left: Job Title, Company + Verified, Queue Pill */}
                  <div className="min-w-0 flex-1">
                    <h3
                      className={`font-extrabold text-sm sm:text-[15px] leading-snug truncate transition-colors ${
                        isDark ? 'text-white' : 'text-[#232B33]'
                      }`}
                    >
                      {job?.title}
                    </h3>
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs mt-0.5 transition-colors ${
                        isDark ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      <span className="truncate max-w-[165px]">{company?.name}</span>
                      <VerifiedBadge email={company?.email} compact />
                    </div>
                    <div className="mt-2.5">
                      <span
                        className={`inline-block text-[11px] font-bold px-3 py-1 rounded-md transition-colors ${
                          isDark
                            ? 'bg-white text-[#DF6A50]'
                            : 'bg-[#232B33] text-white'
                        }`}
                      >
                        Nomor Antrean #{app.queueNumber}
                      </span>
                    </div>
                  </div>

                  {/* Right: 3-Step Visual Status Stepper */}
                  <div className="shrink-0 flex items-start gap-0.5">
                    {/* Step 1: Menunggu */}
                    <div className="flex flex-col items-center w-[46px]">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${circleBg}`}
                        title="Menunggu"
                      >
                        <Hourglass
                          className={`w-4 h-4 ${isDark ? 'text-[#DF6A50]' : 'text-[#22C55E]'}`}
                        />
                      </div>
                      <span
                        className={`text-[9px] text-center leading-tight mt-1 font-medium ${
                          isDark ? 'text-slate-200' : 'text-[#232B33]'
                        }`}
                      >
                        Menunggu
                      </span>
                    </div>

                    {/* Connector 1-2 */}
                    <div className="w-2.5 h-[1.5px] bg-[#C83E5E] mt-4 shrink-0" />

                    {/* Step 2: Chat & Wawancara */}
                    <div className="flex flex-col items-center w-[54px]">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${circleBg}`}
                        title="Chat & Wawancara"
                      >
                        <ClipboardList
                          className={`w-4 h-4 ${
                            step2Reached
                              ? isDark
                                ? 'text-[#DF6A50]'
                                : 'text-[#22C55E]'
                              : isDark
                              ? 'text-slate-400'
                              : 'text-white/80'
                          }`}
                        />
                      </div>
                      <span
                        className={`text-[9px] text-center leading-tight mt-1 font-medium ${
                          isDark ? 'text-slate-200' : 'text-[#232B33]'
                        }`}
                      >
                        Chat &amp;
                        <br />
                        Wawancara
                      </span>
                    </div>

                    {/* Connector 2-3 */}
                    <div className="w-2.5 h-[1.5px] bg-[#C83E5E] mt-4 shrink-0" />

                    {/* Step 3: Terima / Tolak */}
                    <div className="flex flex-col items-center w-[46px]">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${circleBg}`}
                        title={
                          isAccepted ? 'Diterima' : isRejected ? 'Ditolak' : 'Terima / Tolak'
                        }
                      >
                        {isRejected ? (
                          <XCircle className="w-4 h-4 text-red-500" />
                        ) : (
                          <CheckCircle2
                            className={`w-4 h-4 ${
                              isAccepted
                                ? isDark
                                  ? 'text-[#DF6A50]'
                                  : 'text-[#22C55E]'
                                : isDark
                                ? 'text-slate-400'
                                : 'text-white/80'
                            }`}
                          />
                        )}
                      </div>
                      <span
                        className={`text-[9px] text-center leading-tight mt-1 font-medium ${
                          isDark ? 'text-slate-200' : 'text-[#232B33]'
                        }`}
                      >
                        {isAccepted ? (
                          'Diterima'
                        ) : isRejected ? (
                          'Ditolak'
                        ) : (
                          <>
                            Terima
                            <br />
                            Tolak
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Transparent Rejection Reason Note if Rejected */}
                {isRejected && app.rejectionReason && (
                  <div
                    className={`mt-3 p-2.5 rounded-xl text-xs border ${
                      isDark
                        ? 'bg-red-500/15 border-red-400/40 text-red-200'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    <span className="font-bold block mb-0.5">Alasan Penolakan HRD:</span>
                    {app.rejectionReason}
                  </div>
                )}
              </div>
            );
          })}
          </div>
        </div>
      </div>

      {/* Right Column: Always-Visible Live Chat Panel (Matching Daftar Pelamar) */}
      <div className="lg:col-span-7 p-[2px] rounded-[24px] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] shadow-md">
        <div className="rounded-[22px] overflow-hidden flex flex-col h-[540px] bg-[#232B33]">
          {/* White Top Header */}
          <div className="shrink-0 bg-white px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="text-lg sm:text-xl font-extrabold text-[#C83E5E] shrink-0">
                Live Chat
              </span>
              <span className="w-[1.5px] h-8 bg-slate-300 shrink-0" />
              <div className="min-w-0">
                <div className="font-extrabold text-sm text-[#C83E5E] truncate">
                  {selectedCompany ? selectedCompany.name : 'Pilih Lamaran'}
                </div>
                <div className="text-[11px] font-medium text-[#DF6A50] truncate flex items-center gap-1.5">
                  {selectedApp ? (
                    <>
                      <span>{selectedJob?.title}</span>
                      <span>•</span>
                      <span>Antrean #{selectedApp.queueNumber}</span>
                    </>
                  ) : (
                    <span>Klik salah satu lamaran di sebelah kiri</span>
                  )}
                </div>
              </div>
            </div>

            {/* HRD Online Status Indicator Dot */}
            {selectedApp && (
              <div
                className="flex items-center gap-2 shrink-0"
                title={isSelectedHrdOnline ? 'HRD sedang Online' : 'HRD sedang Offline'}
              >
                <span
                  className={`w-3 h-3 rounded-full ${
                    isSelectedHrdOnline ? 'bg-[#00E676] animate-pulse' : 'bg-slate-400'
                  }`}
                />
              </div>
            )}
          </div>

          {/* Transparent Rejection Banner inside Chat Area */}
          {selectedApp?.status === 'Ditolak' && (
            <div className="mx-5 mt-4 p-3.5 rounded-xl bg-red-500/15 border border-red-400/40 text-xs text-red-100 shrink-0">
              <div className="font-bold flex items-center gap-1.5 mb-1 text-red-300">
                <XCircle className="w-4 h-4 shrink-0" />
                Feedback Transparan dari HRD
              </div>
              <p>{selectedApp.rejectionReason || 'Tidak ada catatan tambahan.'}</p>
            </div>
          )}

          {/* Dark Charcoal Chat Body */}
          <div className="flex-1 min-h-0 px-3 py-4 flex">
            <div className="flex-1 overflow-y-auto px-3 pr-4 space-y-3 modal-scroll-dark">
              {!selectedApp || selectedApp.messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-6">
                  <MessagesSquare className="w-16 h-16 mb-3 text-slate-400/60" />
                  <p className="text-sm font-bold text-slate-200">Belum ada percakapan</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm leading-relaxed">
                    {!selectedApp
                      ? 'Klik salah satu lamaran di sebelah kiri untuk membuka Live Chat bersama HRD.'
                      : canWorkerChat
                      ? 'Akses chat sudah terbuka. Anda dapat membalas atau menghubungi HRD di bawah.'
                      : 'Untuk mencegah spam, fitur Live Chat akan terbuka otomatis setelah HRD menyapa duluan atau memasukkan Anda ke Shortlist.'}
                  </p>
                </div>
              ) : (
                selectedApp.messages.map((msg) => {
                  const isMine = msg.sender === 'worker';
                  return (
                    <div
                      key={msg.id}
                      className={`animate-ios-bubble flex items-start gap-2.5 ${
                        isMine ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {!isMine && (
                        <div className="w-8 h-8 rounded-full bg-white text-[#232B33] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          HR
                        </div>
                      )}
                      <div
                        className={`max-w-[78%] rounded-xl px-4 py-2.5 text-sm shadow-sm bg-white text-[#232B33] ${
                          isMine ? 'rounded-tr-sm' : 'rounded-tl-sm'
                        }`}
                      >
                        <p className="leading-relaxed">{msg.text}</p>
                        <div className="flex items-center justify-end gap-1 text-[10px] mt-1 text-slate-400">
                          <span>{msg.time}</span>
                          <CheckCheck className="w-3.5 h-3.5 text-sky-500" />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Bottom Chat Input / Anti-Spam Lock Bar */}
          <div className="shrink-0 bg-[#232B33] border-t border-[#C83E5E]/70 px-5 py-3.5">
            {!selectedApp ? (
              <div
                style={CHAT_INPUT_BORDER}
                className="flex items-center gap-2 rounded-full pl-5 pr-1.5 py-1.5 opacity-60"
              >
                <input
                  type="text"
                  disabled
                  value=""
                  readOnly
                  placeholder="Pilih lamaran untuk mulai chat"
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  disabled
                  className="w-9 h-9 rounded-full bg-white text-[#DF6A50] flex items-center justify-center shrink-0 cursor-not-allowed"
                  aria-label="Kirim pesan"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            ) : !canWorkerChat ? (
              <div className="flex items-center gap-3 text-white text-xs leading-relaxed">
                <Lock className="w-5 h-5 shrink-0 text-white" />
                <span>
                  Untuk mencegah spam, fitur Live Chat akan terbuka otomatis setelah HRD menyapa
                  duluan atau memasukkan Anda ke Shortlist.
                </span>
              </div>
            ) : (
              <form
                onSubmit={handleSend}
                style={CHAT_INPUT_BORDER}
                className="flex items-center gap-2 rounded-full pl-5 pr-1.5 py-1.5"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ketik pesan"
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-9 h-9 rounded-full bg-white hover:bg-rose-50 text-[#DF6A50] flex items-center justify-center shrink-0 transition-transform hover:scale-105 ios-press cursor-pointer"
                  aria-label="Kirim pesan"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
