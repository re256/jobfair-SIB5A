'use client';

import { useJobFair } from '@/app/components/context/JobFairContext';
import { WorkerHome } from '@/app/components/pelamar/WorkerHome';
import { WorkerApplications } from '@/app/components/pelamar/WorkerApplications';
import { WorkerProfileView } from '@/app/components/pelamar/WorkerProfileView';
import { PelamarBottomDock } from '@/app/components/pelamar/PelamarBottomDock';

export default function PelamarDashboardPage() {
  const {
    workerTab,
    sessionResetKey,
    jobs,
    allCompanies,
    applications,
    workerProfile,
    setWorkerProfile,
    isWorkerProfileComplete,
    hrdOnline,
    hrdCompany,
    getJobById,
    getCompanyById,
    handleApplyJob,
    handleSendMessage,
    getUnreadChatCount,
    markChatAsRead,
    showToast,
  } = useJobFair();

  return (
    <>
      {workerTab === 'home' && (
        <div key={`home-${sessionResetKey}`} className="animate-ios-tab">
          <WorkerHome
            jobs={jobs}
            companies={allCompanies}
            applications={applications}
            workerId={workerProfile.id}
            onApply={handleApplyJob}
          />
        </div>
      )}
      {workerTab === 'applications' && (
        <div key={`apps-${sessionResetKey}`} className="animate-ios-tab">
          <WorkerApplications
            applications={applications.filter((a) => a.applicantId === workerProfile.id)}
            getJobById={getJobById}
            getCompanyById={getCompanyById}
            hrdOnline={hrdOnline}
            hrdCompanyId={hrdCompany.id}
            onSendMessage={(appId, text) => handleSendMessage(appId, 'worker', text)}
            getUnreadCount={(appId) => getUnreadChatCount(appId, 'worker')}
            onMarkChatRead={(appId) => markChatAsRead(appId, 'worker')}
          />
        </div>
      )}
      {workerTab === 'profile' && (
        <div key={`profile-${sessionResetKey}`} className="animate-ios-tab">
          <WorkerProfileView
            profile={workerProfile}
            setProfile={setWorkerProfile}
            isComplete={isWorkerProfileComplete}
            showToast={showToast}
          />
        </div>
      )}

      {/* Floating Bottom Navigation Dock (Matching Canva 2.png & 3.png) */}
      <PelamarBottomDock />
    </>
  );
}
