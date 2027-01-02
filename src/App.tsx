import React, { Suspense, lazy, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { AccessibilityToolbar } from './components/accessibility/AccessibilityToolbar';
import { QuickHelpBot } from './components/help/QuickHelpBot';
import { ToastStack } from './components/common/UI';
import { LandingPage } from './pages/LandingPage';

const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard').then((m) => ({ default: m.StudentDashboard })));
const CoursePlayerPage = lazy(() => import('./pages/student/CoursePlayerPage').then((m) => ({ default: m.CoursePlayerPage })));
const ExamPage = lazy(() => import('./pages/student/ExamPage').then((m) => ({ default: m.ExamPage })));
const ActivitiesPage = lazy(() => import('./pages/student/ActivitiesPage').then((m) => ({ default: m.ActivitiesPage })));
const AssignmentsPage = lazy(() => import('./pages/student/AssignmentsPage').then((m) => ({ default: m.AssignmentsPage })));
const StudentQrCard = lazy(() => import('./pages/student/StudentQrCard').then((m) => ({ default: m.StudentQrCard })));
const ParentDashboard = lazy(() => import('./pages/parent/ParentDashboard').then((m) => ({ default: m.ParentDashboard })));
const SpecialistDashboard = lazy(() => import('./pages/specialist/SpecialistDashboard').then((m) => ({ default: m.SpecialistDashboard })));
const InstitutionDashboard = lazy(() => import('./pages/institution/InstitutionDashboard').then((m) => ({ default: m.InstitutionDashboard })));
const AssistantDashboard = lazy(() => import('./pages/assistant/AssistantDashboard').then((m) => ({ default: m.AssistantDashboard })));
const SupportFundPage = lazy(() => import('./pages/support/SupportFundPage').then((m) => ({ default: m.SupportFundPage })));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const SpecialistsDirectory = lazy(() => import('./pages/services/SpecialistsDirectory').then((m) => ({ default: m.SpecialistsDirectory })));
const TrainingCourses = lazy(() => import('./pages/services/TrainingCourses').then((m) => ({ default: m.TrainingCourses })));
const AssessmentPage = lazy(() => import('./pages/services/AssessmentPage').then((m) => ({ default: m.AssessmentPage })));
const ConsultationsPage = lazy(() => import('./pages/services/ConsultationsPage').then((m) => ({ default: m.ConsultationsPage })));
const SubscriptionPage = lazy(() => import('./pages/services/SubscriptionPage').then((m) => ({ default: m.SubscriptionPage })));

const ViewRouter: React.FC = () => {
  const { view } = useApp();
  switch (view) {
    case 'home': return <LandingPage />;
    case 'student-dashboard': return <StudentDashboard />;
    case 'course-player': return <CoursePlayerPage />;
    case 'exam': return <ExamPage />;
    case 'activities': return <ActivitiesPage />;
    case 'assignments': return <AssignmentsPage />;
    case 'qr-card': return <StudentQrCard />;
    case 'parent-dashboard': return <ParentDashboard />;
    case 'specialist-dashboard': return <SpecialistDashboard />;
    case 'institution-dashboard': return <InstitutionDashboard />;
    case 'assistant-dashboard': return <AssistantDashboard />;
    case 'support-fund': return <SupportFundPage />;
    case 'admin-dashboard': return <AdminDashboard />;
    case 'directory': return <SpecialistsDirectory />;
    case 'training': return <TrainingCourses />;
    case 'assessment': return <AssessmentPage />;
    case 'consultations': return <ConsultationsPage />;
    case 'subscription': return <SubscriptionPage />;
    default: return <LandingPage />;
  }
};

const Loading: React.FC = () => (
  <div className="flex min-h-[40vh] items-center justify-center">
    <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#E0F2FE] border-t-[#0EA5E9]" />
  </div>
);

const Inner: React.FC = () => {
  const [a11yOpen, setA11yOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  return (
    <>
      <AppShell onOpenA11y={() => setA11yOpen((v) => !v)} onOpenHelp={() => setHelpOpen((v) => !v)}>
        <Suspense fallback={<Loading />}><ViewRouter /></Suspense>
      </AppShell>
      <AccessibilityToolbar open={a11yOpen} onOpenChange={setA11yOpen} />
      <QuickHelpBot open={helpOpen} onOpenChange={setHelpOpen} />
      <ToastStack />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <Inner />
    </AppProvider>
  );
}
