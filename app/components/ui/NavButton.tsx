'use client';

import React from 'react';

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: number;
  alertDot?: boolean;
  dark?: boolean;
}

export function NavButton({
  active,
  onClick,
  icon,
  label,
  badge = 0,
  alertDot = false,
  dark = false,
}: NavButtonProps) {
  const activeStyles = dark
    ? 'bg-[#DF6A50] text-white shadow-xs'
    : 'bg-orange-50 text-[#DF6A50]';
  const idleStyles = dark
    ? 'text-slate-300 hover:bg-white/10 hover:text-white'
    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
        active ? activeStyles : idleStyles
      }`}
    >
      {icon}
      <span>{label}</span>
      {badge > 0 && (
        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#DF6A50] text-white">
          {badge}
        </span>
      )}
      {alertDot && (
        <span className="w-2 h-2 rounded-full bg-amber-400 absolute top-1.5 right-1.5" />
      )}
    </button>
  );
}
