'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowDownToLine,
  Building2,
  Download,
  FileText,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Rows3,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import type { Company, DocumentAssetType, ToastType } from '@/app/types/jobfair';
import { isVerifiedCompanyEmail, triggerFileDownload } from '@/app/lib/jobfair-data';

interface HrdCompanyProfileProps {
  company: Company;
  setCompany: React.Dispatch<React.SetStateAction<Company>>;
  isComplete: boolean;
  showToast: (message: string, type?: ToastType) => void;
}

type CompanyTextField =
  | 'name'
  | 'email'
  | 'industry'
  | 'phone'
  | 'website'
  | 'address'
  | 'description';
type CompanyDraft = Record<CompanyTextField, string>;
type UploadMode = 'drop' | 'picker';
type FileLayoutMode = 'grid' | 'list' | 'compact';

interface StagedUploadFile {
  id: string;
  name: string;
  type: DocumentAssetType;
  sizeLabel: string;
  url: string;
}

function detectAssetType(fileName: string): DocumentAssetType {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return 'PDF';
  if (/\.(png|jpe?g|webp|gif|svg)$/.test(lower)) return 'Gambar';
  if (/\.(zip|rar|7z)$/.test(lower)) return 'ZIP';
  return 'PDF';
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function HrdCompanyProfile({
  company,
  setCompany,
  isComplete,
  showToast,
}: HrdCompanyProfileProps) {
  const [draft, setDraft] = useState<CompanyDraft>(() => ({
    name: company.name,
    email: company.email,
    industry: company.industry,
    phone: company.phone,
    website: company.website,
    address: company.address,
    description: company.description,
  }));
  const [syncedCompany, setSyncedCompany] = useState<Company>(company);
  const [formError, setFormError] = useState<string>('');

  if (
    syncedCompany.name !== company.name ||
    syncedCompany.email !== company.email ||
    syncedCompany.industry !== company.industry ||
    syncedCompany.phone !== company.phone ||
    syncedCompany.website !== company.website ||
    syncedCompany.address !== company.address ||
    syncedCompany.description !== company.description
  ) {
    setSyncedCompany(company);
    setDraft({
      name: company.name,
      email: company.email,
      industry: company.industry,
      phone: company.phone,
      website: company.website,
      address: company.address,
      description: company.description,
    });
    setFormError('');
  }

  const hasUnsavedChanges =
    draft.name !== company.name ||
    draft.email !== company.email ||
    draft.industry !== company.industry ||
    draft.phone !== company.phone ||
    draft.website !== company.website ||
    draft.address !== company.address ||
    draft.description !== company.description;

  const [showDocModal, setShowDocModal] = useState<boolean>(false);
  const [uploadMode, setUploadMode] = useState<UploadMode>('drop');
  const [fileLayout, setFileLayout] = useState<FileLayoutMode>('grid');
  const [stagedFiles, setStagedFiles] = useState<StagedUploadFile[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const isVerified = isVerifiedCompanyEmail(draft.email);

  useEffect(() => {
    if (!showDocModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowDocModal(false);
        setStagedFiles([]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showDocModal]);

  const handleChange = (field: CompanyTextField, value: string) => {
    setFormError('');
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleDiscardChanges = () => {
    setDraft({
      name: company.name,
      email: company.email,
      industry: company.industry,
      phone: company.phone,
      website: company.website,
      address: company.address,
      description: company.description,
    });
    setFormError('');
  };

  const handleSaveCompanyProfile = () => {
    const trimmed: CompanyDraft = {
      name: draft.name.trim(),
      email: draft.email.trim(),
      industry: draft.industry.trim(),
      phone: draft.phone.trim(),
      website: draft.website.trim(),
      address: draft.address.trim(),
      description: draft.description.trim(),
    };

    if (
      !trimmed.name ||
      !trimmed.email ||
      !trimmed.industry ||
      !trimmed.phone ||
      !trimmed.website ||
      !trimmed.address ||
      !trimmed.description
    ) {
      const msg = 'Mohon lengkapi seluruh kolom wajib bertanda bintang (*).';
      setFormError(msg);
      showToast(msg, 'warning');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed.email)) {
      const msg = 'Format email perusahaan tidak valid.';
      setFormError(msg);
      showToast(msg, 'warning');
      return;
    }

    const normalizedWebsite = /^https?:\/\//i.test(trimmed.website)
      ? trimmed.website
      : `https://${trimmed.website}`;

    const finalData: CompanyDraft = { ...trimmed, website: normalizedWebsite };
    setFormError('');
    setDraft(finalData);
    setCompany((prev) => ({ ...prev, ...finalData }));
    showToast('Profil perusahaan berhasil diperbarui!', 'success');
  };

  const handleAvatarSelected = (file: File | undefined) => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setCompany((prev) => ({ ...prev, avatarUrl: objectUrl }));
    showToast('Foto profil perusahaan berhasil diperbarui!', 'success');
  };

  const addFilesToStage = (fileList: FileList | null | undefined) => {
    if (!fileList || fileList.length === 0) return;
    if (stagedFiles.length === 0) {
      setFileLayout('grid');
    }
    const incoming: StagedUploadFile[] = Array.from(fileList).map((file, idx) => ({
      id: `staged-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      type: detectAssetType(file.name),
      sizeLabel: formatFileSize(file.size),
      url: URL.createObjectURL(file),
    }));
    setStagedFiles((prev) => [...prev, ...incoming]);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    addFilesToStage(e.dataTransfer.files);
  };

  const handleRemoveStaged = (id: string) => {
    setStagedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSaveAsset = () => {
    if (stagedFiles.length === 0) {
      showToast('Pilih atau seret minimal satu file terlebih dahulu sebelum menyimpan.', 'warning');
      return;
    }
    setCompany((prev) => ({
      ...prev,
      documents: [
        ...prev.documents,
        ...stagedFiles.map((f) => ({
          id: `doc-${f.id}`,
          name: f.name,
          type: f.type,
          url: f.url,
        })),
      ],
    }));
    const count = stagedFiles.length;
    setStagedFiles([]);
    setShowDocModal(false);
    showToast(`${count} file/aset perusahaan berhasil ditambahkan!`, 'success');
  };

  const handleRemoveDoc = (docId: string) => {
    setCompany((prev) => ({
      ...prev,
      documents: prev.documents.filter((d) => d.id !== docId),
    }));
    showToast('Dokumen dihapus dari profil perusahaan.', 'info');
  };

  const handleDownloadDoc = (name: string, url: string) => {
    triggerFileDownload(name, url);
    showToast(`Mengunduh ${name}...`, 'info');
  };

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

      {/* Main Clean White Profil Perusahaan Card */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col overflow-hidden">
        {/* Card Header */}
        <div className="shrink-0 px-6 sm:px-8 pt-6 pb-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {/* Avatar with Pencil Edit Button */}
            <div className="relative shrink-0">
              <div className="w-14 h-14 rounded-full bg-[#80848A] text-white flex items-center justify-center font-extrabold text-xl overflow-hidden">
                {company.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={company.avatarUrl}
                    alt={company.name}
                    className="w-full h-full object-cover"
                  />
                ) : draft.name.trim() ? (
                  draft.name.trim()[0].toUpperCase()
                ) : (
                  <Building2 className="w-6 h-6" />
                )}
              </div>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#232B33] hover:bg-[#DF6A50] text-white border-2 border-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                title="Ubah Foto Profil Perusahaan"
                aria-label="Ubah Foto Profil Perusahaan"
              >
                <Pencil className="w-3 h-3" />
              </button>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#232B33] leading-tight">
                  Profil Perusahaan
                </h2>
                {isVerified ? (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-[#2563EB] px-2.5 py-0.5 rounded-full"
                    title="Email domain resmi perusahaan valid"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-[#D97706] px-2.5 py-0.5 rounded-full"
                    title="Gunakan email domain perusahaan untuk mendapatkan badge Verified"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Belum Verified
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
            onClick={() => {
              setStagedFiles([]);
              setUploadMode('drop');
              setShowDocModal(true);
            }}
            className="w-12 h-10 rounded-xl bg-[#232B33] hover:bg-[#DF6A50] text-white flex items-center justify-center transition-colors shadow-xs cursor-pointer shrink-0"
            title="Upload Aset / Dokumen Perusahaan"
            aria-label="Upload Aset Perusahaan"
          >
            <Upload className="w-5 h-5 stroke-[2.2]" />
          </button>
        </div>

        {/* Form Body */}
        <div className="px-6 sm:px-8 py-6 space-y-5">
            {!isComplete && (
              <div className="p-3 rounded-xl border bg-amber-50 border-amber-200 text-amber-900 flex items-center gap-2.5 text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Lengkapi seluruh kolom bertanda bintang (*) agar Anda dapat mengunggah lowongan
                  baru.
                </span>
              </div>
            )}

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
                  Nama Perusahaan*
                </label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="PT Nusantara Digital Kreatif"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Email Perusahaan*
                </label>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="hrd@perusahaan.co.id"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Bidang / Industri*
                </label>
                <input
                  type="text"
                  value={draft.industry}
                  onChange={(e) => handleChange('industry', e.target.value)}
                  placeholder="Teknologi Informasi & SaaS"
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
                  placeholder="021-5150-8899"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Link website resmi*
                </label>
                <input
                  type="url"
                  value={draft.website}
                  onChange={(e) => handleChange('website', e.target.value)}
                  placeholder="https://perusahaan.co.id"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Alamat Perusahaan*
                </label>
                <input
                  type="text"
                  value={draft.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Deskripsi Perusahaan*
                </label>
                <textarea
                  rows={3}
                  value={draft.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Ceritakan profil singkat, fokus bisnis, dan budaya kerja perusahaan Anda"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors resize-none"
                />
              </div>
            </div>

            {/* Dokumen & Aset Perusahaan (reflects selected layout mode; clicking auto-downloads) */}
            <div className="pt-4 border-t border-slate-200">
              <h3 className="text-base font-extrabold text-[#232B33] mb-3">
                Dokumen &amp; Aset Perusahaan
              </h3>
              {company.documents.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Belum ada file terlampir. Klik tombol upload di kanan atas untuk menambahkan aset.
                </p>
              ) : fileLayout === 'grid' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {company.documents.map((doc) => (
                    <div
                      key={doc.id}
                      onClick={() => handleDownloadDoc(doc.name, doc.url)}
                      title={`Klik untuk mengunduh ${doc.name}`}
                      className="relative group p-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 hover:border-slate-300 flex flex-col items-center text-center gap-2 transition-colors cursor-pointer"
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveDoc(doc.id);
                        }}
                        className="absolute top-2 right-2 text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label={`Hapus ${doc.name}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <FileText className="w-7 h-7 text-[#DF6A50]" />
                      <span className="text-xs font-semibold text-[#232B33] truncate w-full">
                        {doc.name}
                      </span>
                      <span className="text-[10px] text-slate-500 inline-flex items-center gap-1">
                        <Download className="w-3 h-3" /> {doc.type}
                      </span>
                    </div>
                  ))}
                </div>
              ) : fileLayout === 'list' ? (
                <div className="space-y-2">
                  {company.documents.map((doc) => (
                    <div
                      key={doc.id}
                      onClick={() => handleDownloadDoc(doc.name, doc.url)}
                      title={`Klik untuk mengunduh ${doc.name}`}
                      className="group px-4 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 hover:border-slate-300 flex items-center justify-between gap-3 text-xs font-medium text-[#232B33] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-[#DF6A50] shrink-0" />
                        <span className="truncate font-semibold">{doc.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 text-slate-600 shrink-0">
                          {doc.type}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#DF6A50]" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveDoc(doc.id);
                          }}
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
                <div className="grid sm:grid-cols-2 gap-2">
                  {company.documents.map((doc) => (
                    <div
                      key={doc.id}
                      onClick={() => handleDownloadDoc(doc.name, doc.url)}
                      title={`Klik untuk mengunduh ${doc.name}`}
                      className="group px-3 py-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 hover:border-slate-300 flex items-center justify-between gap-2 text-xs font-medium text-[#232B33] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-3.5 h-3.5 text-[#DF6A50] shrink-0" />
                        <span className="truncate">{doc.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Download className="w-3 h-3 text-slate-400 group-hover:text-[#DF6A50]" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveDoc(doc.id);
                          }}
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                          aria-label={`Hapus ${doc.name}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Centered Simpan & Optional Discard Buttons */}
            <div className="flex flex-col items-center gap-2 pt-2 pb-2">
              {hasUnsavedChanges && (
                <p className="text-[11px] font-medium text-amber-700">
                  Ada perubahan profil perusahaan yang belum disimpan.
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
                  onClick={handleSaveCompanyProfile}
                  className="w-52 py-3 rounded-xl bg-[#232B33] hover:bg-[#DF6A50] text-white font-bold text-sm shadow-xs transition-colors ios-press cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </div>
        </div>
      </div>

      {/* Pop-up Upload Aset (Clean Modal without Gradient Border) */}
      {showDocModal && (
        <div
          onClick={() => setShowDocModal(false)}
          className="fixed inset-0 m-0 z-50 bg-slate-950/65 flex items-center justify-center p-4 animate-ios-backdrop"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[480px] rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 animate-ios-modal"
          >
            <div>
              {/* Modal Top Bar */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-extrabold text-lg text-[#232B33]">Upload Aset</h3>
                <button
                  type="button"
                  onClick={() => setShowDocModal(false)}
                  className="p-1.5 hover:bg-slate-100 rounded-full text-[#232B33] transition-colors cursor-pointer"
                  aria-label="Tutup pop-up upload aset"
                >
                  <X className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>

              {/* Hidden Multi-File Input */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg,.zip,.doc,.docx"
                onChange={(e) => {
                  addFilesToStage(e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />

              {/* Mini File Uploader Container with FIXED height */}
              <div className="border border-slate-400/80 rounded-xl overflow-hidden bg-white">
                {/* Mode Toolbar (Left: Upload Mode | Right: 3 Working Layout Toggle Buttons) */}
                <div className="px-3 py-2 border-b border-slate-300 flex items-center justify-between bg-slate-50/70">
                  <div className="flex items-center gap-1.5">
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

                  {/* 3 Working Layout Buttons (Default to leftmost after files uploaded; returns to neutral only when clicking one of the other 2 buttons) */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (stagedFiles.length > 0) setFileLayout('grid');
                      }}
                      className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${
                        stagedFiles.length > 0 && fileLayout === 'grid'
                          ? 'bg-[#DF6A50] text-white shadow-xs cursor-pointer'
                          : stagedFiles.length > 0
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
                        if (stagedFiles.length > 0) setFileLayout('list');
                      }}
                      className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${
                        stagedFiles.length > 0 && fileLayout === 'list'
                          ? 'bg-[#DF6A50] text-white shadow-xs cursor-pointer'
                          : stagedFiles.length > 0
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
                        if (stagedFiles.length > 0) setFileLayout('compact');
                      }}
                      className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${
                        stagedFiles.length > 0 && fileLayout === 'compact'
                          ? 'bg-[#DF6A50] text-white shadow-xs cursor-pointer'
                          : stagedFiles.length > 0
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

                {/* Fixed-Height Dashed Coral Dropzone / Multi-File Preview */}
                <div className="p-3">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => {
                      if (uploadMode === 'drop' && stagedFiles.length === 0) {
                        fileInputRef.current?.click();
                      }
                    }}
                    className={`h-[172px] rounded-lg border-[1.5px] border-dashed p-3 flex flex-col transition-colors ${
                      isDragging
                        ? 'border-[#C8563D] bg-orange-50/70'
                        : 'border-[#DF6A50]/75 bg-white'
                    } ${
                      uploadMode === 'drop' && stagedFiles.length === 0
                        ? 'cursor-pointer hover:bg-orange-50/40'
                        : ''
                    }`}
                  >
                    {stagedFiles.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center">
                        {uploadMode === 'drop' ? (
                          <div className="flex flex-col items-center justify-center gap-2.5">
                            <ArrowDownCircle className="w-9 h-9 text-[#232B33] stroke-[2]" />
                            <p className="text-[11px] text-slate-600 max-w-[240px] leading-relaxed">
                              Anda dapat menyeret dan melepas satu atau banyak file sekaligus ke
                              sini.
                            </p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="px-6 py-2 rounded-lg text-xs font-bold bg-slate-200 text-[#232B33] hover:bg-[#DF6A50] hover:text-white transition-colors shadow-xs cursor-pointer"
                            >
                              Pilih File
                            </button>
                            <p className="text-[11px] text-slate-600">
                              Pilih satu atau beberapa file langsung dari perangkat anda
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex-1 min-h-0 flex flex-col">
                        {/* Staged Files List arranged by active fileLayout */}
                        <div className="flex-1 min-h-0 overflow-y-auto pr-1 modal-scroll-inner">
                          {fileLayout === 'grid' ? (
                            <div className="grid grid-cols-3 gap-2">
                              {stagedFiles.map((file) => (
                                <div
                                  key={file.id}
                                  className="relative rounded-lg border border-[#DF6A50]/40 bg-orange-50/40 p-2 flex flex-col items-center text-center gap-1"
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveStaged(file.id)}
                                    className="absolute top-1 right-1 text-slate-400 hover:text-red-600 cursor-pointer"
                                    aria-label={`Hapus ${file.name}`}
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                  <FileText className="w-5 h-5 text-[#DF6A50]" />
                                  <span className="text-[10px] font-semibold text-[#232B33] truncate w-full">
                                    {file.name}
                                  </span>
                                  <span className="text-[9px] text-slate-400">
                                    {file.sizeLabel}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : fileLayout === 'list' ? (
                            <div className="space-y-1.5">
                              {stagedFiles.map((file) => (
                                <div
                                  key={file.id}
                                  className="rounded-lg border border-[#DF6A50]/40 bg-orange-50/40 px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <FileText className="w-3.5 h-3.5 text-[#DF6A50] shrink-0" />
                                    <span className="font-semibold text-[#232B33] truncate">
                                      {file.name}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-[10px] text-slate-500">
                                      {file.type} • {file.sizeLabel}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveStaged(file.id)}
                                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                                      aria-label={`Hapus ${file.name}`}
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 gap-1.5">
                              {stagedFiles.map((file) => (
                                <div
                                  key={file.id}
                                  className="rounded-md border border-[#DF6A50]/40 bg-orange-50/40 px-2 py-1 flex items-center justify-between gap-1.5 text-[11px]"
                                >
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <FileText className="w-3 h-3 text-[#DF6A50] shrink-0" />
                                    <span className="font-medium text-[#232B33] truncate">
                                      {file.name}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveStaged(file.id)}
                                    className="text-slate-400 hover:text-red-600 shrink-0 cursor-pointer"
                                    aria-label={`Hapus ${file.name}`}
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Add More Files Footer Bar inside Dropzone */}
                        <div className="shrink-0 pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <span className="text-slate-500 font-medium">
                            {stagedFiles.length} file siap diunggah
                          </span>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1 font-bold text-[#DF6A50] hover:text-[#C8563D] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Tambah File
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Centered Simpan Button */}
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={handleSaveAsset}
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
