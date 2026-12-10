import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { RolePreviewProvider } from '@/lib/RolePreviewContext';
import { ImpersonationProvider } from '@/lib/ImpersonationContext';
import { PermissionsProvider } from '@/lib/PermissionsContext';
import AppLayout from './components/layout/AppLayout';
import RouteGuard from './components/shared/RouteGuard';
import Dashboard from './pages/Dashboard';
import Staff from './pages/Staff';
import Clients from './pages/Clients';
import ClientProfile from './pages/ClientProfile';
import SessionNotes from './pages/SessionNotes.jsx';
import Incidents from './pages/Incidents';
import EMAR from './pages/EMAR';
import Timecards from './pages/Timecards';
import Compliance from './pages/Compliance';
import Finance from './pages/Finance';
import Goals from './pages/Goals.jsx';
import MyShift from './pages/MyShift';
import Schedule from './pages/Schedule';
import DayProgram from './pages/DayProgram';
import AuditLogPage from './pages/AuditLogPage';
import HRCompliance from './pages/HRCompliance';
import SuperAdmin from './pages/SuperAdmin';
import AgencyAdmin from './pages/AgencyAdmin';
import OnboardingWizard from './pages/OnboardingWizard';
import APIDocs from './pages/APIDocs';
import Reports from './pages/Reports';
import AnnualReport from './pages/AnnualReport';
import BSP from './pages/BSP';
import ISP from './pages/ISP';
import NotificationCenter from './pages/NotificationCenter';
import Archive from './pages/Archive';
import Houses from './pages/Houses';
import ESignatures from './pages/ESignatures';
import SignDocument from './pages/SignDocument';
import TrainingBuilder from './pages/TrainingBuilder';
import MyTrainings from './pages/MyTrainings';
import TrainingVerification from './pages/TrainingVerification';
import TrainingHoursReport from './pages/TrainingHoursReport';
import MonthlySummaries from './pages/MonthlySummaries';
import MonthlySummaryDetail from './pages/MonthlySummaryDetail';
import QuarterlySummaries from './pages/QuarterlySummaries';
import QuarterlySummaryDetail from './pages/QuarterlySummaryDetail';
import Recognition from './pages/Recognition';
import OAuthConsent from './pages/OAuthConsent';
import StaffWelcome from './pages/StaffWelcome';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ProtectedRoute from './components/ProtectedRoute';
import AccountAccessGuard from './components/shared/AccountAccessGuard';
import RedirectIfAuthenticated from './components/shared/RedirectIfAuthenticated';
import StaffOnboardingGuard from './components/shared/StaffOnboardingGuard';
import MyProfile from './pages/MyProfile';
import MyOnboarding from './pages/MyOnboarding';
import Unsubscribe from './pages/Unsubscribe';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, isAuthenticated } = useAuth();
  const location = useLocation();

  // Public routes — render without auth check
  if (location.pathname === '/welcome') {
    // If already authenticated, redirect to the dashboard
    if (isAuthenticated && !isLoadingAuth) {
      return <Navigate to="/" replace />;
    }
    return (
      <Routes>
        <Route path="/welcome" element={<StaffWelcome />} />
      </Routes>
    );
  }

  // Public email preferences page — reachable signed in or out, outside the app layout
  if (location.pathname === '/unsubscribe') {
    return (
      <Routes>
        <Route path="/unsubscribe" element={<Unsubscribe />} />
      </Routes>
    );
  }

  if (isLoadingPublicSettings) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Auth pages */}
      <Route path="/login" element={<RedirectIfAuthenticated><Login /></RedirectIfAuthenticated>} />
      <Route path="/register" element={<RedirectIfAuthenticated><Register /></RedirectIfAuthenticated>} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Every app route requires a session */}
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route element={<AccountAccessGuard />}>
        <Route element={<StaffOnboardingGuard />}>
        <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/staff" element={<RouteGuard path="/staff"><Staff /></RouteGuard>} />
        <Route path="/clients" element={<RouteGuard path="/clients"><Clients /></RouteGuard>} />
        <Route path="/clients/:id" element={<RouteGuard path="/clients"><ClientProfile /></RouteGuard>} />
        <Route path="/session-notes" element={<RouteGuard path="/session-notes"><SessionNotes /></RouteGuard>} />
        <Route path="/incidents" element={<RouteGuard path="/incidents"><Incidents /></RouteGuard>} />
        <Route path="/emar" element={<RouteGuard path="/emar"><EMAR /></RouteGuard>} />
        <Route path="/timecards" element={<RouteGuard path="/timecards"><Timecards /></RouteGuard>} />
        <Route path="/compliance" element={<RouteGuard path="/compliance"><Compliance /></RouteGuard>} />
        <Route path="/finance" element={<RouteGuard path="/finance"><Finance /></RouteGuard>} />
        <Route path="/goals" element={<RouteGuard path="/goals"><Goals /></RouteGuard>} />
        <Route path="/my-shift" element={<RouteGuard path="/my-shift"><MyShift /></RouteGuard>} />
        <Route path="/schedule" element={<RouteGuard path="/schedule"><Schedule /></RouteGuard>} />
        <Route path="/day-program" element={<RouteGuard path="/day-program"><DayProgram /></RouteGuard>} />
        <Route path="/audit-log" element={<RouteGuard path="/audit-log"><AuditLogPage /></RouteGuard>} />
        <Route path="/hr" element={<RouteGuard path="/hr"><HRCompliance /></RouteGuard>} />
        <Route path="/agency-admin" element={<RouteGuard path="/agency-admin"><AgencyAdmin /></RouteGuard>} />
        <Route path="/reports" element={<RouteGuard path="/reports"><Reports /></RouteGuard>} />
        <Route path="/reports/annual" element={<RouteGuard path="/reports"><AnnualReport /></RouteGuard>} />
        <Route path="/bsp" element={<RouteGuard path="/bsp"><BSP /></RouteGuard>} />
        <Route path="/isp" element={<RouteGuard path="/isp"><ISP /></RouteGuard>} />
        <Route path="/notifications" element={<RouteGuard path="/notifications"><NotificationCenter /></RouteGuard>} />
        <Route path="/archive" element={<Archive />} />
        <Route path="/houses" element={<RouteGuard path="/houses"><Houses /></RouteGuard>} />
        <Route path="/hr/signatures" element={<RouteGuard path="/hr/signatures"><ESignatures /></RouteGuard>} />
        <Route path="/hr/trainings" element={<RouteGuard path="/hr/trainings"><TrainingBuilder /></RouteGuard>} />
        <Route path="/my-trainings" element={<RouteGuard path="/my-trainings"><MyTrainings /></RouteGuard>} />
        <Route path="/hr/training-verify" element={<RouteGuard path="/hr/training-verify"><TrainingVerification /></RouteGuard>} />
        <Route path="/reports/training-hours" element={<RouteGuard path="/reports/training-hours"><TrainingHoursReport /></RouteGuard>} />
        <Route path="/summaries/monthly" element={<RouteGuard path="/summaries/monthly"><MonthlySummaries /></RouteGuard>} />
        <Route path="/summaries/monthly/:id" element={<RouteGuard path="/summaries/monthly"><MonthlySummaryDetail /></RouteGuard>} />
        <Route path="/summaries/quarterly" element={<RouteGuard path="/summaries/quarterly"><QuarterlySummaries /></RouteGuard>} />
        <Route path="/summaries/quarterly/:id" element={<RouteGuard path="/summaries/quarterly"><QuarterlySummaryDetail /></RouteGuard>} />
        <Route path="/recognition" element={<RouteGuard path="/recognition"><Recognition /></RouteGuard>} />
        <Route path="/my-profile" element={<RouteGuard path="/my-profile"><MyProfile /></RouteGuard>} />
        </Route>
        </Route>
        {/* Standalone routes — no sidebar layout */}
        <Route path="/my-onboarding" element={<MyOnboarding />} />
        <Route path="/super-admin" element={<SuperAdmin />} />
        <Route path="/onboarding" element={<RouteGuard path="/onboarding"><OnboardingWizard /></RouteGuard>} />
        <Route path="/sign/:requestId" element={<SignDocument />} />
        <Route path="/api/docs" element={<RouteGuard path="/api/docs"><APIDocs /></RouteGuard>} />
        <Route path="/oauth/consent" element={<OAuthConsent />} />
        <Route path="/users" element={<Navigate to="/agency-admin?tab=users" replace />} />
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <RolePreviewProvider>
        <ImpersonationProvider>
          <PermissionsProvider>
            <QueryClientProvider client={queryClientInstance}>
              <Router>
                <AuthenticatedApp />
              </Router>
              <Toaster />
            </QueryClientProvider>
          </PermissionsProvider>
        </ImpersonationProvider>
      </RolePreviewProvider>
    </AuthProvider>
  )
}

export default App