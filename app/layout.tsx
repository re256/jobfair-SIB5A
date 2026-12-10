import type { Metadata } from 'next';
import { Poppins, Geist_Mono } from 'next/font/google';
import './globals.css';
import { JobFairProvider } from '@/app/components/context/JobFairContext';
import { ToastNotification } from '@/app/components/ui/ToastNotification';

const poppins = Poppins({
  variable: '--font-poppins',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'JOBFAIR — Platform Rekrutmen Anti-Ghosting',
  description:
    'Portal rekrutmen transparan untuk Pelamar dan HRD/Perusahaan dengan gaji jelas, feedback penolakan, Live Chat, dan Video Call.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="id"
      className={`${poppins.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <JobFairProvider>
          {children}
          <ToastNotification />
        </JobFairProvider>
      </body>
    </html>
  );
}
