'use client';

import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useJobFair } from '@/app/components/context/JobFairContext';

export function ToastNotification() {
  const { toast } = useJobFair();

  if (!toast) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] max-w-sm">
      <div
        key={toast.message}
        className={`animate-ios-toast px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2.5 ${
          toast.type === 'warning'
            ? 'bg-amber-50 border-amber-200 text-amber-800'
            : toast.type === 'info'
            ? 'bg-indigo-50 border-indigo-200 text-indigo-800'
            : 'bg-emerald-50 border-emerald-200 text-emerald-800'
        }`}
      >
        {toast.type === 'warning' ? (
          <AlertTriangle className="w-4 h-4 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
