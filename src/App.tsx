import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import LoginPage from "./pages/LoginPage";
import SsoPage from "./pages/SsoPage";
import PaymentApprovalsPage from "./pages/PaymentApprovalsPage";
import DashboardPage from "./pages/DashboardPage";
import MarksEntryPage from "./pages/MarksEntryPage";
import ReportsPage from "./pages/ReportsPage";
import StudentsPage from "./pages/StudentsPage";
import FeedbackPage from "./pages/FeedbackPage";
import TeachersPage from "./pages/TeachersPage";
import SubjectsPage from "./pages/SubjectsPage";
import UsersPage from "./pages/UsersPage";
import SettingsPage from "./pages/SettingsPage";
import AnnouncementsPage from "./pages/AnnouncementsPage";
import MyClassStudentsPage from "./pages/MyClassStudentsPage";
import AcademicYearsPage from "./pages/AcademicYearsPage";
import UnlockRequestsPage from "./pages/UnlockRequestsPage";
import MarksWindowsPage from "./pages/MarksWindowsPage";
import ParentLoginsPage from "./pages/ParentLoginsPage";
import MarketingPage from "./pages/MarketingPage";
import DormitoriesPage from "./pages/DormitoriesPage";
import PerformanceLettersPage from "./pages/PerformanceLettersPage";
import GraduatedStudentsPage from "./pages/GraduatedStudentsPage";
import NotFound from "./pages/NotFound";
import InstallPWA from "./components/InstallPWA";
import IntroSplash from "./components/AppIntro";
import EnableNotifications from "./components/EnableNotifications";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <IntroSplash />
        <InstallPWA />
        <EnableNotifications />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/sso" element={<SsoPage />} />
            <Route path="/wa-approve" element={<PaymentApprovalsPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/marks-entry" element={<MarksEntryPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/records" element={<ReportsPage />} />
            <Route path="/teachers" element={<TeachersPage />} />
            <Route path="/subjects" element={<SubjectsPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />
            <Route path="/my-class-students" element={<MyClassStudentsPage />} />
            <Route path="/academic-years" element={<AcademicYearsPage />} />
            <Route path="/unlock-requests" element={<UnlockRequestsPage />} />
            <Route path="/series-control" element={<MarksWindowsPage />} />
            <Route path="/parent-logins" element={<ParentLoginsPage />} />
            <Route path="/marketing" element={<MarketingPage />} />
            <Route path="/dormitories" element={<DormitoriesPage />} />
            <Route path="/performance-letters" element={<PerformanceLettersPage />} />
            <Route path="/graduated-students" element={<GraduatedStudentsPage />} />
            <Route path="/bulk-sms" element={<Navigate to="/marketing" replace />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

