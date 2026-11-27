import { lazy, Suspense } from "react";
import { BrowserRouter, Link, Routes, Route, useLocation } from "react-router-dom";
import LandingPage from "../pages/public/LandingPage";
import RouteErrorBoundary from "./RouteErrorBoundary";
import AuthGuard from "./guards/AuthGuard";
import { useAuth } from "../hooks/useAuth";
const ForgotPassword = lazy(() => import("../pages/public/ForgotPassword"));
const Login = lazy(() => import("../pages/public/Login"));
const RegisterClient = lazy(() => import("../pages/public/RegisterClient"));
const RegisterCompany = lazy(() => import("../pages/public/RegisterCompany"));
const CompanyPublicProfile = lazy(() => import("../pages/public/CompanyPublicProfile"));
const Favorites = lazy(() => import("../pages/client/Favorites"));
const CartPage = lazy(() => import("../pages/public/CartPage"));
const ClientHome = lazy(() => import("../pages/client/ClientHome"));
const CompanyDashboard = lazy(() => import("../pages/company/CompanyDashboard"));
const CompanyProfile = lazy(() => import("../pages/company/CompanyProfile"));
const CompanyProducts = lazy(() => import("../pages/company/CompanyProducts"));
const CreateProduct = lazy(() => import("../pages/company/CreateProduct"));
const CompanyGallery = lazy(() => import("../pages/company/CompanyGallery"));
const EditProduct = lazy(() => import("../pages/company/EditProduct"));
export default function AppRoutes() {
  return <BrowserRouter><RouteContent /></BrowserRouter>;
}

function RouteContent() {
  const { key } = useLocation();
  const { profileModuleUnavailable } = useAuth();
  return (
    <RouteErrorBoundary locationKey={key} profileModuleUnavailable={profileModuleUnavailable}>
      <Suspense fallback={<main role="status" className="flex min-h-screen items-center justify-center bg-black text-[#D4AF37]">Carregando página...</main>}>
      <Routes>
        {/* Rotas públicas */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/recuperar-senha" element={<ForgotPassword />} />
        <Route path="/cadastro/cliente" element={<RegisterClient />} />
        <Route path="/cadastro/empresa" element={<RegisterCompany />} />
        <Route path="/empresas/:slug" element={<CompanyPublicProfile />} />
        <Route path="/explorar" element={<ClientHome />} />
        <Route path="/carrinho" element={<CartPage />} />

        <Route path="/favoritos" element={<AuthGuard allowedRoles={["client"]}><Favorites /></AuthGuard>} />
        {/* Rotas privadas do cliente */}
        <Route
          path="/cliente/dashboard"
          element={
            <AuthGuard allowedRoles={["client"]}>
              <ClientHome />
            </AuthGuard>
          }
        />

        {/* Rotas privadas da empresa */}
        <Route
          path="/empresa/dashboard"
          element={
            <AuthGuard allowedRoles={["company"]}>
              <CompanyDashboard />
            </AuthGuard>
          }
        />

        <Route
          path="/empresa/perfil"
          element={
            <AuthGuard allowedRoles={["company"]}>
              <CompanyProfile />
            </AuthGuard>
          }
        />

        <Route
          path="/empresa/produtos"
          element={
            <AuthGuard allowedRoles={["company"]}>
              <CompanyProducts />
            </AuthGuard>
          }
        />

        <Route
          path="/empresa/produtos/novo"
          element={
            <AuthGuard allowedRoles={["company"]}>
              <CreateProduct />
            </AuthGuard>
          }
        />

        <Route
          path="/empresa/galeria"
          element={
            <AuthGuard allowedRoles={["company"]}>
              <CompanyGallery />
            </AuthGuard>
          }
        />

        <Route
          path="/empresa/produtos/:productId/editar"
          element={
            <AuthGuard allowedRoles={["company"]}>
              <EditProduct />
            </AuthGuard>
          }
        />

        <Route path="*" element={<main className="min-h-screen bg-black p-10 text-white"><h1>Página não encontrada</h1><Link className="text-[#D4AF37] underline" to="/explorar">Explorar empresas</Link></main>} />
      </Routes>
      </Suspense>
    </RouteErrorBoundary>
  );
}
