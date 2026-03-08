import { Amplify } from 'aws-amplify';
import { Authenticator, useAuthenticator } from '@aws-amplify/ui-react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { AssignmentsPage } from '@/pages/AssignmentsPage';
import { AssignmentDetailPage } from '@/pages/AssignmentDetailPage';
import { ScoresPage } from '@/pages/ScoresPage';
import { AdminPage } from '@/pages/AdminPage';

// amplify_outputs.json is generated after running `npx ampx sandbox`
import outputs from '../amplify_outputs.json';
Amplify.configure(outputs);

function AuthedContent() {
  const { authStatus } = useAuthenticator((ctx) => [ctx.authStatus]);

  if (authStatus === 'configuring') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (authStatus !== 'authenticated') {
    return <LoginPage />;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/score" element={<AdminPage />} />
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/assignments" element={<AssignmentsPage />} />
        <Route path="/assignments/:id" element={<AssignmentDetailPage />} />
        <Route path="/scores" element={<ScoresPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Authenticator.Provider>
        <AuthedContent />
        <Toaster position="bottom-right" />
      </Authenticator.Provider>
    </BrowserRouter>
  );
}
