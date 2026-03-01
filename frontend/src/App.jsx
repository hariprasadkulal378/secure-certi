import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/layout/AdminLayout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import GenerateCertificatePage from "./pages/GenerateCertificatePage";
import CertificatesPage from "./pages/CertificatesPage";
import PublicVerifyPage from "./pages/PublicVerifyPage";
import HomePage from "./pages/HomePage";

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/verify" element={<PublicVerifyPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="generate" element={<GenerateCertificatePage />} />
        <Route path="certificates" element={<CertificatesPage />} />
        <Route path="verify" element={<PublicVerifyPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
