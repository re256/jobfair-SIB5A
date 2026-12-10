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

type CompanyTextField = 'name' | 'email' | 'industry' | 'phone' | 'website' | 'address';
type UploadMode = 'drop' | 'picker';
type FileLayoutMode = 'grid' | 'list' | 'compact';

interface StagedUploadFile {
  id: string;
  name: string;
  type: DocumentAssetType;
  sizeLabel: string;
  url: string;
}

const GRADIENT_CARD_BORDER: React.CSSProperties = {
  border: '2px solid transparent',
  backgroundImage:
    'linear-gradient(#ffffff, #ffffff), linear-gradient(90deg, #DF6A50, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

const GRADIENT_PILL_BORDER: React.CSSProperties = {
  border: '1.5px solid transparent',
  backgroundImage:
    'linear-gradient(#ffffff, #ffffff), linear-gradient(90deg, #DF6A50, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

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
  const [showDocModal, setShowDocModal] = useState<boolean>(false);
  const [uploadMode, setUploadMode] = useState<UploadMode>('drop');
  const [fileLayout, setFileLayout] = useState<FileLayoutMode>('grid');
  const [stagedFiles, setStagedFiles] = useState<StagedUploadFile[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const isVerified = isVerifiedCompanyEmail(company.email);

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
    setCompany((prev) => ({ ...prev, [field]: value }));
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

      {/* Main Framed Profil Perusahaan Card (Canva 17.png) */}
      <div
        style={GRADIENT_CARD_BORDER}
        className="rounded-[28px] shadow-[0_14px_40px_rgba(35,43,51,0.1)] flex flex-col max-h-[calc(100vh-175px)] overflow-hidden"
      >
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
                ) : company.name.trim() ? (
                  company.name.trim()[0].toUpperCase()
                ) : (
                  <Building2 className="w-6 h-6" />
                )}
              </div>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#232B33] hover:bg-gradient-to-r hover:from-[#DF6A50] hover:to-[#B5186B] text-white border-2 border-white flex items-center justify-center shadow-sm transition-all cursor-pointer"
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
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full"
                    title="Email domain resmi perusahaan valid"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full"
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

          {/* Dark Upload Icon Button (hover -> coral-magenta gradient) */}
          <button
            type="button"
            onClick={() => {
              setStagedFiles([]);
              setUploadMode('drop');
              setShowDocModal(true);
            }}
            className="w-12 h-10 rounded-xl bg-[#232B33] hover:bg-gradient-to-r hover:from-[#DF6A50] hover:to-[#B5186B] text-[#DF6A50] hover:text-white flex items-center justify-center transition-all shadow-sm cursor-pointer shrink-0"
            title="Upload Aset / Dokumen Perusahaan"
            aria-label="Upload Aset Perusahaan"
          >
            <Upload className="w-5 h-5 stroke-[2.2]" />
          </button>
        </div>

        {/* Scrollable Form Body with Inset Coral Scrollbar */}
        <div className="flex-1 min-h-0 px-3 sm:px-4 py-4 flex">
          <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-1 pr-4 sm:pr-5 space-y-5 modal-scroll-inner">
            {!isComplete && (
              <div className="p-3 rounded-xl border bg-amber-50 border-amber-200 text-amber-900 flex items-center gap-2.5 text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Lengkapi seluruh kolom bertanda bintang (*) agar Anda dapat mengunggah lowongan
                  baru.
                </span>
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
                  value={company.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="PT Nusantara Digital Kreatif"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#C83E5E] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Email Perusahaan*
                </label>
                <input
                  type="email"
                  value={company.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="hrd@perusahaan.co.id"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#C83E5E] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Bidang / Industri*
                </label>
                <input
                  type="text"
                  value={company.industry}
                  onChange={(e) => handleChange('industry', e.target.value)}
                  placeholder="Teknologi Informasi & SaaS"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#C83E5E] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Nomor Telepon*
                </label>
                <input
                  type="text"
                  value={company.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="021-5150-8899"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#C83E5E] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Link website resmi*
                </label>
                <input
                  type="url"
                  value={company.website}
                  onChange={(e) => handleChange('website', e.target.value)}
                  placeholder="https://perusahaan.co.id"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#C83E5E] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Alamat Perusahaan*
                </label>
                <input
                  type="text"
                  value={company.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#232B33]/65 bg-white text-sm text-[#232B33] focus:border-[#C83E5E] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors"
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
                      style={GRADIENT_PILL_BORDER}
                      title={`Klik untuk mengunduh ${doc.name}`}
                      className="relative group p-3.5 rounded-xl flex flex-col items-center text-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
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
                      <span className="text-[10px] text-slate-400 inline-flex items-center gap-1">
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
                      style={GRADIENT_PILL_BORDER}
                      title={`Klik untuk mengunduh ${doc.name}`}
                      className="group px-4 py-2.5 rounded-xl flex items-center justify-between gap-3 text-xs font-medium text-[#232B33] hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-[#DF6A50] shrink-0" />
                        <span className="truncate font-semibold">{doc.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-500 shrink-0">
                          {doc.type}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#C83E5E]" />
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
                      style={GRADIENT_PILL_BORDER}
                      title={`Klik untuk mengunduh ${doc.name}`}
                      className="group px-3 py-1.5 rounded-lg flex items-center justify-between gap-2 text-xs font-medium text-[#232B33] hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-3.5 h-3.5 text-[#DF6A50] shrink-0" />
                        <span className="truncate">{doc.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Download className="w-3 h-3 text-slate-400 group-hover:text-[#C83E5E]" />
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

            {/* Centered Simpan Button */}
            <div className="flex justify-center pt-2 pb-2">
              <button
                type="button"
                onClick={() => showToast('Profil perusahaan berhasil diperbarui!', 'success')}
                className="w-52 py-3 rounded-xl bg-[#232B33] hover:bg-gradient-to-r hover:from-[#DF6A50] hover:to-[#B5186B] text-white font-bold text-sm shadow-sm transition-all ios-press cursor-pointer"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pop-up Upload Aset (Multi-File + Working 3 Layout Toggle Buttons + Fixed Size) */}
      {showDocModal && (
        <div
          onClick={() => setShowDocModal(false)}
          className="fixed inset-0 m-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4 animate-ios-backdrop"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[480px] p-[2px] rounded-[24px] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] shadow-2xl animate-ios-modal"
          >
            <div className="bg-white rounded-[22px] p-6">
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
                      className={`w-6 h-6 rounded flex items-center justify-center transition-all ${
                        stagedFiles.length > 0 && fileLayout === 'grid'
                          ? 'bg-gradient-to-r from-[#DF6A50] to-[#B5186B] text-white shadow-xs cursor-pointer'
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
                      className={`w-6 h-6 rounded flex items-center justify-center transition-all ${
                        stagedFiles.length > 0 && fileLayout === 'list'
                          ? 'bg-gradient-to-r from-[#DF6A50] to-[#B5186B] text-white shadow-xs cursor-pointer'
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
                      className={`w-6 h-6 rounded flex items-center justify-center transition-all ${
                        stagedFiles.length > 0 && fileLayout === 'compact'
                          ? 'bg-gradient-to-r from-[#DF6A50] to-[#B5186B] text-white shadow-xs cursor-pointer'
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
                        ? 'border-[#B5186B] bg-rose-50/70'
                        : 'border-[#C83E5E]/75 bg-white'
                    } ${
                      uploadMode === 'drop' && stagedFiles.length === 0
                        ? 'cursor-pointer hover:bg-rose-50/30'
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
                              className="px-6 py-2 rounded-lg text-xs font-bold bg-[#D8DBDF] text-[#232B33] hover:bg-gradient-to-r hover:from-[#DF6A50] hover:to-[#B5186B] hover:text-white transition-all shadow-xs cursor-pointer"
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
                                  className="relative rounded-lg border border-[#C83E5E]/40 bg-rose-50/30 p-2 flex flex-col items-center text-center gap-1"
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
                                  className="rounded-lg border border-[#C83E5E]/40 bg-rose-50/30 px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs"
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
                                  className="rounded-md border border-[#C83E5E]/40 bg-rose-50/30 px-2 py-1 flex items-center justify-between gap-1.5 text-[11px]"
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
                            className="inline-flex items-center gap-1 font-bold text-[#C83E5E] hover:text-[#DF6A50] cursor-pointer"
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
                  className="px-10 py-2 rounded-full bg-[#232B33] hover:bg-gradient-to-r hover:from-[#DF6A50] hover:to-[#B5186B] text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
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
