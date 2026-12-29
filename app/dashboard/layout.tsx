import React from 'react';
import { DashboardHeader } from '@/app/components/layout/DashboardHeader';
import { VideoCallOverlay } from '@/app/components/video/VideoCallOverlay';

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="h-screen w-full overflow-hidden bg-[#F8FAFC] font-sans text-[#232B33] flex flex-col">
      <DashboardHeader />
      <div className="flex-1 min-h-0 overflow-y-auto [scrollbar-gutter:stable]">
        <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24">
          {children}
        </main>
      </div>
      <VideoCallOverlay />
    </div>
  );
}
