import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { AccessibilityToolbar } from './components/accessibility/AccessibilityToolbar';
import { QuickHelpBot } from './components/help/QuickHelpBot';
import { ToastStack } from './components/common/UI';
import { LandingPage } from './pages/LandingPage';
import { StudentPortal } from './pages/StudentPortal';
import { ParentFollowup } from './pages/ParentFollowup';
import { AdminPanel } from './pages/AdminPanel';

const ViewRouter: React.FC = () => {
  const { view } = useApp();
  switch (view) {
    case 'student': return <StudentPortal />;
    case 'parent': return <ParentFollowup />;
    case 'admin': return <AdminPanel />;
    default: return <LandingPage />;
  }
};

const Inner: React.FC = () => {
  const [a11yOpen, setA11yOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  return (
    <>
      <AppShell onOpenA11y={() => setA11yOpen((v) => !v)} onOpenHelp={() => setHelpOpen((v) => !v)}>
        <main><ViewRouter /></main>
      </AppShell>
      <AccessibilityToolbar open={a11yOpen} onOpenChange={setA11yOpen} />
      <QuickHelpBot open={helpOpen} onOpenChange={setHelpOpen} />
      <ToastStack />
    </>
  );
};

export default function App() {
  return <AppProvider><Inner /></AppProvider>;
}
