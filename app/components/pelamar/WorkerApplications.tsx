'use client';

import React, { useEffect, useRef, useState } from 'react';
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
  getUnreadCount: (appId: string) => number;
  onMarkChatRead: (appId: string) => void;
}

export function WorkerApplications({
  applications,
  getJobById,
  getCompanyById,
  hrdOnline,
  hrdCompanyId,
  onSendMessage,
  getUnreadCount,
  onMarkChatRead,
}: WorkerApplicationsProps) {
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState<string>('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const selectedApp = selectedAppId
    ? applications.find((a) => a.id === selectedAppId) ?? null
    : null;
  const selectedJob = selectedApp ? getJobById(selectedApp.jobId) : undefined;
  const selectedCompany = selectedJob ? getCompanyById(selectedJob.companyId) : undefined;

  const selectedMessageCount = selectedApp?.messages.length ?? 0;

  useEffect(() => {
    if (!selectedApp) return;
    onMarkChatRead(selectedApp.id);
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [selectedApp, selectedMessageCount, onMarkChatRead]);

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
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
        <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <h3 className="font-bold text-[#232B33] text-lg">Belum Ada Lamaran</h3>
        <p className="text-sm text-slate-500 mt-1">
          Mulai lamar pekerjaan di halaman Beranda untuk memantau status dan antrean Anda di sini.
        </p>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Riwayat Lamaran */}
      <div className="lg:col-span-5">
        <h2 className="font-extrabold text-[#232B33] text-2xl mb-4">Riwayat Lamaran</h2>

        <div className="lg:max-h-[540px] lg:overflow-y-auto pr-1.5 space-y-3 modal-scroll-inner">
          {applications.map((app) => {
            const job = getJobById(app.jobId);
            const company = job ? getCompanyById(job.companyId) : undefined;
            const isSelected = selectedApp?.id === app.id;
            const unreadCount = isSelected ? 0 : getUnreadCount(app.id);

            const step2Reached =
              app.hrdHasMessaged ||
              app.status === 'Shortlist' ||
              app.status === 'Diterima' ||
              app.status === 'Ditolak';
            const isAccepted = app.status === 'Diterima';
            const isRejected = app.status === 'Ditolak';

            return (
              <div
                key={app.id}
                onClick={() => setSelectedAppId(app.id)}
                className={`rounded-2xl px-4 py-3.5 cursor-pointer bg-white transition-[border-color,box-shadow,transform] duration-200 ios-press ${
                  isSelected
                    ? 'border-2 border-[#DF6A50] shadow-sm'
                    : 'border border-slate-200 hover:border-slate-300 hover:shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  {/* Left: Job Title, Company + Verified, Queue Pill */}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-sm sm:text-[15px] leading-snug truncate text-[#232B33]">
                      {job?.title}
                    </h3>
                    <div className="inline-flex items-center gap-1.5 text-xs mt-0.5 text-slate-600">
                      <span className="truncate max-w-[165px]">{company?.name}</span>
                      <VerifiedBadge email={company?.email} compact />
                    </div>
                    <div className="mt-2.5 flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center justify-center text-[11px] leading-4 font-bold px-3 py-1 rounded-md bg-[#232B33] text-white">
                        Nomor Antrean #{app.queueNumber}
                      </span>
                      {unreadCount > 0 && (
                        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[11px] leading-4 font-bold bg-[#DF6A50] text-white shadow-xs whitespace-nowrap">
                          {unreadCount} pesan baru
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right: 3-Step Visual Status Stepper */}
                  <div className="shrink-0 flex items-start gap-0.5">
                    {/* Step 1: Menunggu */}
                    <div className="flex flex-col items-center w-[46px]">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center bg-[#16A34A] text-white"
                        title="Menunggu"
                      >
                        <Hourglass className="w-4 h-4" />
                      </div>
                      <span className="text-[9px] text-center leading-tight mt-1 font-medium text-[#232B33]">
                        Menunggu
                      </span>
                    </div>

                    {/* Connector 1-2 */}
                    <div
                      className={`w-2.5 h-[2px] mt-4 shrink-0 ${
                        step2Reached ? 'bg-[#16A34A]' : 'bg-slate-200'
                      }`}
                    />

                    {/* Step 2: Chat & Wawancara */}
                    <div className="flex flex-col items-center w-[54px]">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          step2Reached
                            ? 'bg-[#16A34A] text-white'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                        title="Chat & Wawancara"
                      >
                        <ClipboardList className="w-4 h-4" />
                      </div>
                      <span className="text-[9px] text-center leading-tight mt-1 font-medium text-[#232B33]">
                        Chat &amp;
                        <br />
                        Wawancara
                      </span>
                    </div>

                    {/* Connector 2-3 */}
                    <div
                      className={`w-2.5 h-[2px] mt-4 shrink-0 ${
                        isAccepted
                          ? 'bg-[#16A34A]'
                          : isRejected
                          ? 'bg-[#DC2626]'
                          : 'bg-slate-200'
                      }`}
                    />

                    {/* Step 3: Terima / Tolak */}
                    <div className="flex flex-col items-center w-[46px]">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          isRejected
                            ? 'bg-[#DC2626] text-white'
                            : isAccepted
                            ? 'bg-[#16A34A] text-white'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                        title={
                          isAccepted ? 'Diterima' : isRejected ? 'Ditolak' : 'Terima / Tolak'
                        }
                      >
                        {isRejected ? (
                          <XCircle className="w-4 h-4" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                      </div>
                      <span className="text-[9px] text-center leading-tight mt-1 font-medium text-[#232B33]">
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
                  <div className="mt-3 p-2.5 rounded-xl text-xs bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]">
                    <span className="font-bold block mb-0.5">Alasan Penolakan HRD:</span>
                    {app.rejectionReason}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Unified Clean Light Live Chat Panel */}
      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col h-[540px]">
        {/* Header */}
        <div className="shrink-0 bg-white px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="text-base sm:text-lg font-extrabold text-[#232B33] shrink-0">
              Live Chat
            </span>
            <span className="w-px h-7 bg-slate-200 shrink-0" />
            <div className="min-w-0">
              <div className="font-bold text-sm text-[#DF6A50] truncate">
                {selectedCompany ? selectedCompany.name : 'Pilih Lamaran'}
              </div>
              <div className="text-[11px] font-medium text-slate-500 truncate flex items-center gap-1.5">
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

          {/* HRD Online Status Indicator */}
          {selectedApp && (
            <div
              className="flex items-center gap-1.5 shrink-0 text-[11px] font-semibold text-slate-600"
              title={isSelectedHrdOnline ? 'HRD sedang Online' : 'HRD sedang Offline'}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isSelectedHrdOnline ? 'bg-[#16A34A] animate-pulse' : 'bg-slate-400'
                }`}
              />
              <span className="hidden sm:inline">{isSelectedHrdOnline ? 'Online' : 'Offline'}</span>
            </div>
          )}
        </div>

        {/* Transparent Rejection Banner inside Chat Area */}
        {selectedApp?.status === 'Ditolak' && (
          <div className="mx-5 mt-4 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] shrink-0">
            <div className="font-bold flex items-center gap-1.5 mb-1 text-[#DC2626]">
              <XCircle className="w-4 h-4 shrink-0" />
              Feedback Transparan dari HRD
            </div>
            <p>{selectedApp.rejectionReason || 'Tidak ada catatan tambahan.'}</p>
          </div>
        )}

        {/* Calm Light Chat Body (#F8FAFC) */}
        <div className="flex-1 min-h-0 bg-[#F8FAFC] overflow-y-auto px-5 py-4 space-y-3 modal-scroll-inner">
          {!selectedApp || selectedApp.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <MessagesSquare className="w-14 h-14 mb-3 text-slate-300" />
              <p className="text-sm font-bold text-[#232B33]">Belum ada percakapan</p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm leading-relaxed">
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
                    <div className="w-8 h-8 rounded-full bg-[#232B33] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      HR
                    </div>
                  )}
                  <div
                    className={`max-w-[78%] rounded-xl px-4 py-2.5 text-sm shadow-xs ${
                      isMine
                        ? 'bg-[#DF6A50] text-white rounded-tr-sm'
                        : 'bg-white border border-slate-200 text-[#232B33] rounded-tl-sm'
                    }`}
                  >
                    <p className="leading-relaxed">{msg.text}</p>
                    <div
                      className={`flex items-center justify-end gap-1 text-[10px] mt-1 ${
                        isMine ? 'text-white/80' : 'text-slate-400'
                      }`}
                    >
                      <span>{msg.time}</span>
                      {isMine && <CheckCheck className="w-3.5 h-3.5 text-white/90" />}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Bottom Chat Input / Anti-Spam Lock Bar */}
        <div className="shrink-0 bg-white border-t border-slate-200 px-5 py-3.5">
          {!selectedApp ? (
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 pl-4 pr-1.5 py-1.5 opacity-70">
              <input
                type="text"
                disabled
                value=""
                readOnly
                placeholder="Pilih lamaran untuk mulai chat"
                className="flex-1 bg-transparent text-sm text-slate-500 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                disabled
                className="w-9 h-9 rounded-full bg-slate-300 text-white flex items-center justify-center shrink-0 cursor-not-allowed"
                aria-label="Kirim pesan"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          ) : !canWorkerChat ? (
            <div className="flex items-center gap-3 rounded-xl bg-slate-100 border border-slate-200 px-3.5 py-2.5 text-slate-600 text-xs leading-relaxed">
              <Lock className="w-4 h-4 shrink-0 text-slate-500" />
              <span>
                Untuk mencegah spam, fitur Live Chat akan terbuka otomatis setelah HRD menyapa
                duluan atau memasukkan Anda ke Shortlist.
              </span>
            </div>
          ) : (
            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 rounded-full border border-slate-300 bg-[#F8FAFC] focus-within:border-[#DF6A50] focus-within:bg-white pl-4 pr-1.5 py-1.5 transition-colors"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ketik pesan..."
                className="flex-1 bg-transparent text-sm text-[#232B33] placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-full bg-[#DF6A50] hover:bg-[#C8563D] text-white flex items-center justify-center shrink-0 transition-colors ios-press cursor-pointer"
                aria-label="Kirim pesan"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
