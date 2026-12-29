'use client';

import { useJobFair } from '@/app/components/context/JobFairContext';
import { HrdManageJobs } from '@/app/components/hrd/HrdManageJobs';
import { HrdCompanyProfile } from '@/app/components/hrd/HrdCompanyProfile';
import { HrdBottomDock } from '@/app/components/hrd/HrdBottomDock';

export default function HrdDashboardPage() {
  const {
    hrdTab,
    setHrdTab,
    sessionResetKey,
    jobs,
    setJobs,
    hrdCompany,
    setHrdCompany,
    isCompanyProfileComplete,
    applications,
    getApplicantById,
    handleUpdateApplicationStatus,
    handleToggleShortlist,
    handleSendMessage,
    getUnreadChatCount,
    markChatAsRead,
    handleStartVideoCall,
    showToast,
  } = useJobFair();

  return (
    <>
      {hrdTab === 'jobs' && (
        <div key={`jobs-${sessionResetKey}`} className="animate-ios-tab">
          <HrdManageJobs
            jobs={jobs.filter((j) => j.companyId === hrdCompany.id)}
            setJobs={setJobs}
            hrdCompany={hrdCompany}
            isCompanyProfileComplete={isCompanyProfileComplete}
            applications={applications}
            getApplicantById={getApplicantById}
            onUpdateStatus={handleUpdateApplicationStatus}
            onToggleShortlist={handleToggleShortlist}
            onSendMessage={(appId, text) => handleSendMessage(appId, 'hrd', text)}
            getUnreadCount={(appId) => getUnreadChatCount(appId, 'hrd')}
            onMarkChatRead={(appId) => markChatAsRead(appId, 'hrd')}
            onStartVideoCall={handleStartVideoCall}
            showToast={showToast}
            goToCompanyProfile={() => setHrdTab('profile')}
          />
        </div>
      )}
      {hrdTab === 'profile' && (
        <div key={`hrd-profile-${sessionResetKey}`} className="animate-ios-tab">
          <HrdCompanyProfile
            company={hrdCompany}
            setCompany={setHrdCompany}
            isComplete={isCompanyProfileComplete}
            showToast={showToast}
          />
        </div>
      )}

      {/* Floating Bottom Navigation Dock for Perusahaan (Canva 7.png & 8.png) */}
      <HrdBottomDock />
    </>
  );
}
