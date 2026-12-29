'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowDownToLine,
  CheckCircle2,
  Download,
  FileText,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Rows3,
  Upload,
  User,
  X,
} from 'lucide-react';
import type {
  CompanyDocument,
  ToastType,
  WorkerDocuments,
  WorkerProfile,
} from '@/app/types/jobfair';
import { triggerFileDownload } from '@/app/lib/jobfair-data';

interface WorkerProfileViewProps {
  profile: WorkerProfile;
  setProfile: React.Dispatch<React.SetStateAction<WorkerProfile>>;
  isComplete: boolean;
  showToast: (message: string, type?: ToastType) => void;
}

type WorkerTextField = 'name' | 'birthPlaceDate' | 'address' | 'email' | 'phone';
type WorkerDraft = Record<WorkerTextField, string>;
type DocKey = keyof WorkerDocuments;
type UploadMode = 'drop' | 'picker';
type FileLayoutMode = 'grid' | 'list' | 'compact';

export function WorkerProfileView({
  profile,
  setProfile,
  isComplete,
  showToast,
}: WorkerProfileViewProps) {
  const [draft, setDraft] = useState<WorkerDraft>(() => ({
    name: profile.name,
    birthPlaceDate: profile.birthPlaceDate,
    address: profile.address,
    email: profile.email,
    phone: profile.phone,
  }));
  const [syncedProfile, setSyncedProfile] = useState<WorkerProfile>(profile);
  const [formError, setFormError] = useState<string>('');

  if (
    syncedProfile.name !== profile.name ||
    syncedProfile.birthPlaceDate !== profile.birthPlaceDate ||
    syncedProfile.address !== profile.address ||
    syncedProfile.email !== profile.email ||
    syncedProfile.phone !== profile.phone
  ) {
    setSyncedProfile(profile);
    setDraft({
      name: profile.name,
      birthPlaceDate: profile.birthPlaceDate,
      address: profile.address,
      email: profile.email,
      phone: profile.phone,
    });
    setFormError('');
  }

  const hasUnsavedChanges =
    draft.name !== profile.name ||
    draft.birthPlaceDate !== profile.birthPlaceDate ||
    draft.address !== profile.address ||
    draft.email !== profile.email ||
    draft.phone !== profile.phone;

  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [uploadMode, setUploadMode] = useState<UploadMode>('drop');
  const [fileLayout, setFileLayout] = useState<FileLayoutMode>('grid');
  const [stagedDocs, setStagedDocs] = useState<WorkerDocuments>(profile.documents);
  const [stagedUrls, setStagedUrls] = useState<Partial<Record<DocKey, string>>>(
    profile.documentUrls ?? {}
  );
  const [stagedExtraDocs, setStagedExtraDocs] = useState<CompanyDocument[]>(
    profile.extraDocuments ?? []
  );
  const [draggingKey, setDraggingKey] = useState<DocKey | null>(null);

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const cvInputRef = useRef<HTMLInputElement | null>(null);
  const ijazahInputRef = useRef<HTMLInputElement | null>(null);
  const portfolioInputRef = useRef<HTMLInputElement | null>(null);

  const inputRefMap: Record<DocKey, React.RefObject<HTMLInputElement | null>> = {
    cv: cvInputRef,
    ijazah: ijazahInputRef,
    portfolio: portfolioInputRef,
  };

  useEffect(() => {
    if (!showUploadModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowUploadModal(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showUploadModal]);

  const openUploadModal = (mode: UploadMode = 'drop') => {
    setStagedDocs(profile.documents);
    setStagedUrls(profile.documentUrls ?? {});
    setStagedExtraDocs(profile.extraDocuments ?? []);
    setUploadMode(mode);
    setShowUploadModal(true);
  };

  const handleChange = (field: WorkerTextField, value: string) => {
    setFormError('');
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleDiscardChanges = () => {
    setDraft({
      name: profile.name,
      birthPlaceDate: profile.birthPlaceDate,
      address: profile.address,
      email: profile.email,
      phone: profile.phone,
    });
    setFormError('');
  };

  const handleSaveProfile = () => {
    const trimmed: WorkerDraft = {
      name: draft.name.trim(),
      birthPlaceDate: draft.birthPlaceDate.trim(),
      address: draft.address.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
    };

    if (
      !trimmed.name ||
      !trimmed.birthPlaceDate ||
      !trimmed.email ||
      !trimmed.phone ||
      !trimmed.address
    ) {
      const msg = 'Mohon lengkapi seluruh kolom wajib bertanda bintang (*).';
      setFormError(msg);
      showToast(msg, 'warning');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed.email)) {
      const msg = 'Format alamat email tidak valid.';
      setFormError(msg);
      showToast(msg, 'warning');
      return;
    }

    setFormError('');
    setDraft(trimmed);
    setProfile((prev) => ({ ...prev, ...trimmed }));
    showToast('Profil pelamar berhasil disimpan!', 'success');
  };

  const handleAvatarSelected = (file: File | undefined) => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setProfile((prev) => ({ ...prev, avatarUrl: objectUrl }));
    showToast('Foto profil berhasil diperbarui!', 'success');
  };

  const handleFilesForSlot = (docKey: DocKey, fileList: FileList | null | undefined) => {
    if (!fileList || fileList.length === 0) return;
    const hadNoFiles =
      !stagedDocs.cv.trim() &&
      !stagedDocs.ijazah.trim() &&
      !stagedDocs.portfolio.trim() &&
      stagedExtraDocs.length === 0;
    if (hadNoFiles) {
      setFileLayout('grid');
    }
    const files = Array.from(fileList);

    if (docKey === 'portfolio') {
      const [first, ...rest] = files;
      const firstUrl = URL.createObjectURL(first);
      if (!stagedDocs.portfolio) {
        setStagedDocs((prev) => ({ ...prev, portfolio: first.name }));
        setStagedUrls((prev) => ({ ...prev, portfolio: firstUrl }));
        if (rest.length > 0) {
          setStagedExtraDocs((prev) => [
            ...prev,
            ...rest.map((f, idx) => ({
              id: `extra-${Date.now()}-${idx}`,
              name: f.name,
              type: 'File',
              url: URL.createObjectURL(f),
            })),
          ]);
        }
      } else {
        setStagedExtraDocs((prev) => [
          ...prev,
          ...files.map((f, idx) => ({
            id: `extra-${Date.now()}-${idx}`,
            name: f.name,
            type: 'File',
            url: URL.createObjectURL(f),
          })),
        ]);
      }
      return;
    }

    const [first, ...rest] = files;
    const objectUrl = URL.createObjectURL(first);
    setStagedDocs((prev) => ({ ...prev, [docKey]: first.name }));
    setStagedUrls((prev) => ({ ...prev, [docKey]: objectUrl }));
    if (rest.length > 0) {
      setStagedExtraDocs((prev) => [
        ...prev,
        ...rest.map((f, idx) => ({
          id: `extra-${Date.now()}-${idx}`,
          name: f.name,
          type: 'File',
          url: URL.createObjectURL(f),
        })),
      ]);
    }
  };

  const handleRemoveStagedDoc = (docId: string) => {
    if (docId === 'cv' || docId === 'ijazah') {
      setStagedDocs((prev) => ({ ...prev, [docId]: '' }));
      setStagedUrls((prev) => ({ ...prev, [docId]: undefined }));
      return;
    }
    if (docId === 'portfolio') {
      if (stagedExtraDocs.length > 0) {
        const [nextPrimary, ...remaining] = stagedExtraDocs;
        setStagedDocs((prev) => ({ ...prev, portfolio: nextPrimary.name }));
        setStagedUrls((prev) => ({ ...prev, portfolio: nextPrimary.url }));
        setStagedExtraDocs(remaining);
      } else {
        setStagedDocs((prev) => ({ ...prev, portfolio: '' }));
        setStagedUrls((prev) => ({ ...prev, portfolio: undefined }));
      }
      return;
    }
    setStagedExtraDocs((prev) => prev.filter((item) => item.id !== docId));
  };

  const handleDropSlot = (docKey: DocKey, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDraggingKey(null);
    handleFilesForSlot(docKey, e.dataTransfer.files);
  };

  const handleSaveDocuments = () => {
    setProfile((prev) => ({
      ...prev,
      documents: stagedDocs,
      documentUrls: stagedUrls,
      extraDocuments: stagedExtraDocs,
    }));
    setShowUploadModal(false);
    showToast('Dokumen pelamar berhasil diperbarui!', 'success');
  };

  const handleDownloadFile = (fileName: string, url?: string) => {
    triggerFileDownload(fileName, url);
    showToast(`Mengunduh ${fileName}...`, 'info');
  };

  const allUploadedDocs = [
    ...(profile.documents.cv.trim()
      ? [
          {
            id: 'cv',
            title: 'Curriculum Vitae',
            name: profile.documents.cv,
            url: profile.documentUrls?.cv,
          },
        ]
      : []),
    ...(profile.documents.ijazah.trim()
      ? [
          {
            id: 'ijazah',
            title: 'Ijazah',
            name: profile.documents.ijazah,
            url: profile.documentUrls?.ijazah,
          },
        ]
      : []),
    ...(profile.documents.portfolio.trim()
      ? [
          {
            id: 'portfolio',
            title: 'Lainnya',
            name: profile.documents.portfolio,
            url: profile.documentUrls?.portfolio,
          },
        ]
      : []),
    ...(profile.extraDocuments ?? []).map((extra) => ({
      id: extra.id,
      title: 'Lainnya',
      name: extra.name,
      url: extra.url,
    })),
  ];

  const initials = draft.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const extraFileCount = (stagedDocs.portfolio ? 1 : 0) + stagedExtraDocs.length;

  const allStagedDocs = [
    ...(stagedDocs.cv.trim()
      ? [{ id: 'cv', title: 'CV', name: stagedDocs.cv }]
      : []),
    ...(stagedDocs.ijazah.trim()
      ? [{ id: 'ijazah', title: 'Ijazah', name: stagedDocs.ijazah }]
      : []),
    ...(stagedDocs.portfolio.trim()
      ? [{ id: 'portfolio', title: 'File', name: stagedDocs.portfolio }]
      : []),
    ...stagedExtraDocs.map((extra) => ({
      id: extra.id,
      title: 'File',
      name: extra.name,
    })),
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Hidden Avatar File Picker */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleAvatarSelected(e.target.files?.[0])}
        className="hidden"
      />

      {/* Main Clean White Profil Pelamar Card */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col overflow-hidden">
        {/* Card Header */}
        <div className="shrink-0 px-6 sm:px-8 pt-6 pb-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {/* Avatar with Pencil Edit Button */}
            <div className="relative shrink-0">
              <div className="w-14 h-14 rounded-full bg-[#80848A] text-white flex items-center justify-center font-extrabold text-xl overflow-hidden">
                {profile.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials || <User className="w-6 h-6" />
                )}
              </div>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#232B33] hover:bg-[#DF6A50] text-white border-2 border-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                title="Ubah Foto Profil"
                aria-label="Ubah Foto Profil"
              >
                <Pencil className="w-3 h-3" />
              </button>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#232B33] leading-tight">
                  Profil
                </h2>
                {isComplete ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-[#16A34A] px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Siap Melamar
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-[#D97706] px-2.5 py-0.5 rounded-full">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Belum Lengkap
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Pastikan data diisi dengan benar dan lengkap
              </p>
            </div>
          </div>

          {/* Dark Upload Icon Button */}
          <button
            type="button"
            onClick={() => openUploadModal('drop')}
            className="w-12 h-10 rounded-xl bg-[#232B33] hover:bg-[#DF6A50] text-white flex items-center justify-center transition-colors shadow-xs cursor-pointer shrink-0"
            title="Upload Dokumen Pelamar"
            aria-label="Upload Dokumen Pelamar"
          >
            <Upload className="w-5 h-5 stroke-[2.2]" />
          </button>
        </div>

        {/* Form Body */}
        <div className="px-6 sm:px-8 py-6 space-y-5">
            {formError && (
              <div className="p-3 rounded-xl border bg-red-50 border-red-200 text-red-700 flex items-center gap-2.5 text-xs font-medium">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Form Inputs */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Nama Lengkap*
                </label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Tempat &amp; Tanggal Lahir*
                </label>
                <input
                  type="text"
                  value={draft.birthPlaceDate}
                  onChange={(e) => handleChange('birthPlaceDate', e.target.value)}
                  placeholder="Contoh: Bandung, 14 Mei 1998"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">Email*</label>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Nomor Telepon*
                </label>
                <input
                  type="text"
                  value={draft.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Alamat*
                </label>
                <textarea
                  rows={2}
                  value={draft.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Alamat domisili saat ini"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors resize-none"
                />
              </div>
            </div>

            {/* Dokumen Terlampir (only appears after upload; reflects layout mode; clicking auto-downloads) */}
            <div className="pt-4 border-t border-slate-200">
              <h3 className="text-center text-base font-extrabold text-[#232B33] mb-3.5">
                Dokumen Terlampir
              </h3>
              {allUploadedDocs.length === 0 ? (
                <p className="text-center text-xs text-slate-400 italic py-2">
                  Belum ada file terlampir. Klik tombol upload di kanan atas untuk mengunggah CV
                  dan dokumen lainnya.
                </p>
              ) : fileLayout === 'list' ? (
                <div className="space-y-2">
                  {allUploadedDocs.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => handleDownloadFile(doc.name, doc.url)}
                      title={`Klik untuk mengunduh ${doc.name}`}
                      className="group w-full text-left px-4 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 hover:border-slate-300 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-4 h-4 text-[#DF6A50] shrink-0" />
                        <span className="text-xs font-bold text-[#232B33] shrink-0">{doc.title}</span>
                        <span className="text-xs text-slate-600 truncate">{doc.name}</span>
                      </div>
                      <Download className="w-4 h-4 text-slate-400 group-hover:text-[#DF6A50] shrink-0" />
                    </button>
                  ))}
                </div>
              ) : fileLayout === 'compact' ? (
                <div className="grid sm:grid-cols-2 gap-2">
                  {allUploadedDocs.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => handleDownloadFile(doc.name, doc.url)}
                      title={`Klik untuk mengunduh ${doc.name}`}
                      className="group text-left px-3 py-2 rounded-lg border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 hover:border-slate-300 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-[#DF6A50] shrink-0" />
                        <span className="text-xs font-semibold text-[#232B33] truncate">
                          {doc.name}
                        </span>
                      </div>
                      <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#DF6A50] shrink-0" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid sm:grid-cols-3 gap-3">
                  {allUploadedDocs.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => handleDownloadFile(doc.name, doc.url)}
                      title={`Klik untuk mengunduh ${doc.name}`}
                      className="group text-center px-3.5 py-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 hover:border-slate-300 flex flex-col items-center gap-2 transition-colors cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#232B33] flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-white" />
                      </div>
                      <div className="min-w-0 w-full">
                        <div className="text-xs font-bold text-[#232B33] leading-tight truncate">
                          {doc.title}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">
                          {doc.name}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 group-hover:text-[#DF6A50] transition-colors">
                        <Download className="w-3 h-3" /> Unduh
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Centered Simpan & Optional Discard Buttons */}
            <div className="flex flex-col items-center gap-2 pt-2 pb-2">
              {hasUnsavedChanges && (
                <p className="text-[11px] font-medium text-amber-700">
                  Ada perubahan biodata yang belum disimpan.
                </p>
              )}
              <div className="flex items-center justify-center gap-3">
                {hasUnsavedChanges && (
                  <button
                    type="button"
                    onClick={handleDiscardChanges}
                    className="px-6 py-3 rounded-xl bg-slate-200 hover:bg-slate-300 text-[#232B33] font-bold text-sm transition-colors ios-press cursor-pointer"
                  >
                    Batal
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  className="w-52 py-3 rounded-xl bg-[#232B33] hover:bg-[#DF6A50] text-white font-bold text-sm shadow-xs transition-colors ios-press cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </div>
        </div>
      </div>

      {/* Pop-up Upload Aset Pelamar (Clean Modal without Gradient Border) */}
      {showUploadModal && (
        <div
          onClick={() => setShowUploadModal(false)}
          className="fixed inset-0 m-0 z-50 bg-slate-950/65 flex items-center justify-center p-4 animate-ios-backdrop"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 animate-ios-modal"
          >
            <div>
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-extrabold text-lg text-[#232B33]">Upload Aset</h3>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="p-1.5 hover:bg-slate-100 rounded-full text-[#232B33] transition-colors cursor-pointer"
                  aria-label="Tutup pop-up upload aset"
                >
                  <X className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>

              {/* Hidden File Inputs */}
              <input
                ref={cvInputRef}
                type="file"
                multiple
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  handleFilesForSlot('cv', e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <input
                ref={ijazahInputRef}
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => {
                  handleFilesForSlot('ijazah', e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <input
                ref={portfolioInputRef}
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg,.zip,.doc,.docx"
                onChange={(e) => {
                  handleFilesForSlot('portfolio', e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />

              {/* Mini Uploader Box with FIXED content height */}
              <div className="border border-slate-400/80 rounded-xl overflow-hidden bg-white">
                {/* Toolbar */}
                <div className="px-3 py-2 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/70">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setUploadMode('picker')}
                      className={`w-6 h-6 rounded flex items-center justify-center transition-colors cursor-pointer ${
                        uploadMode === 'picker'
                          ? 'bg-[#232B33] text-white'
                          : 'bg-white border border-slate-300 text-[#232B33] hover:bg-slate-100'
                      }`}
                      title="Mode Pilih File dari Perangkat"
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setUploadMode('drop')}
                      className={`w-6 h-6 rounded flex items-center justify-center transition-colors cursor-pointer ${
                        uploadMode === 'drop'
                          ? 'bg-[#232B33] text-white'
                          : 'bg-white border border-slate-300 text-[#232B33] hover:bg-slate-100'
                      }`}
                      title="Mode Seret & Lepas File"
                    >
                      <ArrowDownToLine className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-[10px] text-slate-600 truncate hidden sm:block">
                    {uploadMode === 'drop'
                      ? 'Seret & lepas file (bisa lebih dari satu)'
                      : 'Pilih file langsung dari perangkat anda'}
                  </p>

                  {/* 3 Working Layout Buttons (Default to leftmost after files uploaded; returns to neutral only when clicking one of the other 2 buttons) */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (allStagedDocs.length > 0) setFileLayout('grid');
                      }}
                      className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${
                        allStagedDocs.length > 0 && fileLayout === 'grid'
                          ? 'bg-[#DF6A50] text-white shadow-xs cursor-pointer'
                          : allStagedDocs.length > 0
                            ? 'text-slate-500 hover:bg-slate-200 hover:text-[#232B33] cursor-pointer'
                            : 'text-slate-500 cursor-default'
                      }`}
                      title="Susunan Grid"
                      aria-label="Susunan Grid"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (allStagedDocs.length > 0) setFileLayout('list');
                      }}
                      className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${
                        allStagedDocs.length > 0 && fileLayout === 'list'
                          ? 'bg-[#DF6A50] text-white shadow-xs cursor-pointer'
                          : allStagedDocs.length > 0
                            ? 'text-slate-500 hover:bg-slate-200 hover:text-[#232B33] cursor-pointer'
                            : 'text-slate-500 cursor-default'
                      }`}
                      title="Susunan Daftar Detail"
                      aria-label="Susunan Daftar Detail"
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (allStagedDocs.length > 0) setFileLayout('compact');
                      }}
                      className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${
                        allStagedDocs.length > 0 && fileLayout === 'compact'
                          ? 'bg-[#DF6A50] text-white shadow-xs cursor-pointer'
                          : allStagedDocs.length > 0
                            ? 'text-slate-500 hover:bg-slate-200 hover:text-[#232B33] cursor-pointer'
                            : 'text-slate-500 cursor-default'
                      }`}
                      title="Susunan Baris Padat"
                      aria-label="Susunan Baris Padat"
                    >
                      <Rows3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Fixed-Height Content Area */}
                <div className="p-3.5 h-[184px] flex flex-col justify-center">
                  {allStagedDocs.length > 0 ? (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDraggingKey('portfolio');
                      }}
                      onDragLeave={() => setDraggingKey(null)}
                      onDrop={(e) => handleDropSlot('portfolio', e)}
                      className={`h-full rounded-lg border-[1.5px] border-dashed p-2.5 flex flex-col transition-colors ${
                        draggingKey === 'portfolio'
                          ? 'border-[#C8563D] bg-orange-50/70'
                          : 'border-[#DF6A50]/75 bg-white'
                      }`}
                    >
                      <div className="flex-1 min-h-0 overflow-y-auto pr-1 modal-scroll-inner">
                        {fileLayout === 'grid' ? (
                          <div className="grid grid-cols-3 gap-2">
                            {allStagedDocs.map((doc) => (
                              <div
                                key={doc.id}
                                className="relative rounded-lg border border-[#DF6A50]/40 bg-orange-50/40 p-2 flex flex-col items-center text-center gap-1"
                              >
                                <button
                                  type="button"
                                  onClick={() => handleRemoveStagedDoc(doc.id)}
                                  className="absolute top-1 right-1 text-slate-400 hover:text-red-600 cursor-pointer"
                                  aria-label={`Hapus ${doc.name}`}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                                <FileText className="w-5 h-5 text-[#DF6A50]" />
                                <span className="text-[10px] font-semibold text-[#232B33] truncate w-full">
                                  {doc.name}
                                </span>
                                <span className="text-[9px] text-slate-400">{doc.title}</span>
                              </div>
                            ))}
                          </div>
                        ) : fileLayout === 'list' ? (
                          <div className="space-y-1.5">
                            {allStagedDocs.map((doc) => (
                              <div
                                key={doc.id}
                                className="rounded-lg border border-[#DF6A50]/40 bg-orange-50/40 px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <FileText className="w-3.5 h-3.5 text-[#DF6A50] shrink-0" />
                                  <span className="font-semibold text-[#232B33] truncate">
                                    {doc.name}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="text-[10px] text-slate-500">{doc.title}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveStagedDoc(doc.id)}
                                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                                    aria-label={`Hapus ${doc.name}`}
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-1.5">
                            {allStagedDocs.map((doc) => (
                              <div
                                key={doc.id}
                                className="rounded-md border border-[#DF6A50]/40 bg-orange-50/40 px-2 py-1 flex items-center justify-between gap-1.5 text-[11px]"
                              >
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <FileText className="w-3 h-3 text-[#DF6A50] shrink-0" />
                                  <span className="font-medium text-[#232B33] truncate">
                                    {doc.name}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveStagedDoc(doc.id)}
                                  className="text-slate-400 hover:text-red-600 shrink-0 cursor-pointer"
                                  aria-label={`Hapus ${doc.name}`}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="shrink-0 pt-2 mt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-slate-500 font-medium truncate">
                          {allStagedDocs.length} file siap diunggah
                        </span>
                        <div className="flex items-center gap-2.5 shrink-0">
                          {!stagedDocs.cv.trim() && (
                            <button
                              type="button"
                              onClick={() => cvInputRef.current?.click()}
                              className="inline-flex items-center gap-0.5 font-bold text-[#DF6A50] hover:text-[#C8563D] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              CV
                            </button>
                          )}
                          {!stagedDocs.ijazah.trim() && (
                            <button
                              type="button"
                              onClick={() => ijazahInputRef.current?.click()}
                              className="inline-flex items-center gap-0.5 font-bold text-[#DF6A50] hover:text-[#C8563D] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              Ijazah
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => portfolioInputRef.current?.click()}
                            className="inline-flex items-center gap-0.5 font-bold text-[#DF6A50] hover:text-[#C8563D] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            Tambah File
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : uploadMode === 'drop' ? (
                    <div className="grid grid-cols-3 gap-2.5 h-full">
                      {[
                        {
                          key: 'ijazah' as DocKey,
                          label: 'Upload Ijazah Anda',
                          preview: stagedDocs.ijazah,
                        },
                        {
                          key: 'cv' as DocKey,
                          label: 'Upload CV Anda',
                          preview: stagedDocs.cv,
                        },
                        {
                          key: 'portfolio' as DocKey,
                          label: 'Upload File Anda',
                          preview:
                            extraFileCount > 1
                              ? `${extraFileCount} file dipilih`
                              : stagedDocs.portfolio,
                        },
                      ].map((slot) => {
                        const isOver = draggingKey === slot.key;
                        return (
                          <div
                            key={slot.key}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDraggingKey(slot.key);
                            }}
                            onDragLeave={() => setDraggingKey(null)}
                            onDrop={(e) => handleDropSlot(slot.key, e)}
                            onClick={() => inputRefMap[slot.key].current?.click()}
                            className={`h-full rounded-lg border-[1.5px] border-dashed px-2 py-3 text-center flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer ${
                              isOver
                                ? 'border-[#C8563D] bg-orange-50/70'
                                : 'border-[#DF6A50]/75 bg-white hover:bg-orange-50/40'
                            }`}
                          >
                            <ArrowDownCircle className="w-7 h-7 text-[#232B33] stroke-[2] shrink-0" />
                            <div className="text-[10px] font-semibold text-[#232B33] leading-tight">
                              {slot.label}
                            </div>
                            {slot.preview && (
                              <div className="text-[9px] text-[#DF6A50] font-medium truncate max-w-full px-1">
                                {slot.preview}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col justify-between h-full gap-2.5">
                      {[
                        {
                          key: 'cv' as DocKey,
                          label: 'Upload CV Anda',
                          preview: stagedDocs.cv,
                        },
                        {
                          key: 'ijazah' as DocKey,
                          label: 'Upload Ijazah Anda',
                          preview: stagedDocs.ijazah,
                        },
                        {
                          key: 'portfolio' as DocKey,
                          label: 'Upload File Anda (Bisa banyak)',
                          preview:
                            extraFileCount > 1
                              ? `${stagedDocs.portfolio} (+${extraFileCount - 1} file lainnya)`
                              : stagedDocs.portfolio,
                        },
                      ].map((slot) => (
                        <div
                          key={slot.key}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDraggingKey(slot.key);
                          }}
                          onDragLeave={() => setDraggingKey(null)}
                          onDrop={(e) => handleDropSlot(slot.key, e)}
                          className="flex-1 rounded-lg border-[1.5px] border-dashed border-[#DF6A50]/75 px-3.5 py-2 flex items-center justify-between gap-3 bg-white"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-[#232B33] truncate">
                              {slot.preview || slot.label}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => inputRefMap[slot.key].current?.click()}
                            className="px-3.5 py-1.5 rounded-md text-[10px] font-bold bg-slate-200 text-[#232B33] hover:bg-[#DF6A50] hover:text-white transition-colors shrink-0 cursor-pointer"
                          >
                            Pilih File
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Centered Simpan Button */}
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={handleSaveDocuments}
                  className="px-10 py-2 rounded-full bg-[#232B33] hover:bg-[#DF6A50] text-white font-bold text-xs shadow-xs transition-colors cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
