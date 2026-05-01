import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import PatientDashboard from "./pages/patient/Dashboard";
import Medications from "./pages/patient/Medications";
import MedicationDetail from "./pages/patient/MedicationDetail";
import Today from "./pages/patient/Today";
import Analytics from "./pages/patient/Analytics";
import Settings from "./pages/patient/Settings";
import CaregiverDashboard from "./pages/caregiver/Dashboard";
import PatientDetail from "./pages/caregiver/PatientDetail";
import Alerts from "./pages/caregiver/Alerts";
import DoctorReport from "./pages/doctor/Report";
import AdminMetrics from "./pages/admin/Metrics";
import { RoleGuard } from "./router/RoleGuard";
import { useAuth } from "@/store/auth";
import { tokenStore } from "@/lib/api";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 },
  },
});

function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const refreshMe = useAuth((s) => s.refreshMe);
  useEffect(() => {
    if (tokenStore.get()) refreshMe();
  }, [refreshMe]);
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <BrowserRouter>
        <AuthBootstrap>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/patient/dashboard" element={<RoleGuard allow={["patient"]}><PatientDashboard /></RoleGuard>} />
            <Route path="/patient/medications" element={<RoleGuard allow={["patient"]}><Medications /></RoleGuard>} />
            <Route path="/patient/medications/:id" element={<RoleGuard allow={["patient"]}><MedicationDetail /></RoleGuard>} />
            <Route path="/patient/today" element={<RoleGuard allow={["patient"]}><Today /></RoleGuard>} />
            <Route path="/patient/analytics" element={<RoleGuard allow={["patient"]}><Analytics /></RoleGuard>} />
            <Route path="/patient/settings" element={<RoleGuard allow={["patient"]}><Settings /></RoleGuard>} />

            <Route path="/caregiver/dashboard" element={<RoleGuard allow={["caregiver","doctor"]}><CaregiverDashboard /></RoleGuard>} />
            <Route path="/caregiver/patients/:id" element={<RoleGuard allow={["caregiver","doctor"]}><PatientDetail /></RoleGuard>} />
            <Route path="/caregiver/alerts" element={<RoleGuard allow={["caregiver","doctor"]}><Alerts /></RoleGuard>} />

            <Route path="/doctor/dashboard" element={<RoleGuard allow={["doctor"]}><CaregiverDashboard /></RoleGuard>} />
            <Route path="/doctor/report" element={<RoleGuard allow={["doctor"]}><DoctorReport /></RoleGuard>} />
            <Route path="/doctor/alerts" element={<RoleGuard allow={["doctor"]}><Alerts /></RoleGuard>} />

            <Route path="/admin/metrics" element={<RoleGuard allow={["admin"]}><AdminMetrics /></RoleGuard>} />
            <Route path="/admin/settings" element={<Navigate to="/admin/metrics" replace />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthBootstrap>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
