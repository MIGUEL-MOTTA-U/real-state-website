import { lazy, Suspense, useEffect, useState } from "react";
import { PublicSite } from "./components/PublicSite";
import {
  clearLogoutReturn,
  cognitoEnabled,
  getSession,
  handleAuthCallback,
  hasAuthCallbackParams,
  isLogoutReturn,
  signOut,
} from "./services/auth";
import type { ApiListing } from "./services/types";

// El sitio público es la primera pantalla: el panel y el login se cargan en
// chunks aparte solo cuando se necesitan (mejor primera carga en redes lentas).
const LoginPage = lazy(() =>
  import("./components/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const DashboardShell = lazy(() =>
  import("./components/DashboardShell").then((m) => ({ default: m.DashboardShell })),
);
const ListingDetailView = lazy(() =>
  import("./components/ListingDetailView").then((m) => ({ default: m.ListingDetailView })),
);

type AppView = "public" | "login" | "dashboard" | "listing-detail" | "auth-transition";

function ViewLoader() {
  return (
    <div className="h-full flex items-center justify-center bg-[#F8F7F4]">
      <div className="w-8 h-8 bg-[#C9A84C] flex items-center justify-center animate-pulse">
        <span className="text-[#0B1F3A] font-black text-xs tracking-tighter">C21</span>
      </div>
    </div>
  );
}

export default function App() {
  // Con una sesión de Cognito vigente la recarga vuelve directo al panel.
  // En retornos de login/logout se bloquea el render público para evitar flashes.
  const [view, setView] = useState<AppView>(() => {
    if (hasAuthCallbackParams() || isLogoutReturn()) return "auth-transition";
    return cognitoEnabled() && getSession() ? "dashboard" : "public";
  });
  // Listing seleccionado cuando se navega desde PublicSite a la ficha detalle.
  const [selectedListing, setSelectedListing] = useState<ApiListing | null>(null);

  // Retorno del Hosted UI de Cognito (?code=...): intercambia el código por
  // tokens y entra al panel sin pintar primero el sitio público.
  useEffect(() => {
    if (isLogoutReturn()) {
      clearLogoutReturn();
      setView("public");
      return;
    }

    if (!hasAuthCallbackParams()) return;

    handleAuthCallback()
      .then((authenticated) => {
        setView(authenticated ? "dashboard" : "public");
      })
      .catch(() => {
        /* código inválido/expirado: se queda en el sitio público */
        setView("public");
      });
  }, []);

  const handleLogout = () => {
    setView("auth-transition");
    signOut();
    if (!cognitoEnabled()) setView("public");
  };

  return (
    <div className="size-full overflow-x-clip">
      {view === "auth-transition" && <ViewLoader />}
      {view === "public" && (
        <PublicSite
          onNavigateToDashboard={() => setView("login")}
          onViewListing={(listing) => {
            setSelectedListing(listing);
            setView("listing-detail");
          }}
        />
      )}
      {view === "listing-detail" && selectedListing && (
        <Suspense fallback={<ViewLoader />}>
          {/* Contenedor con padding propio: la ficha pública no vive
              dentro de DashboardShell (que ya aporta p-6). Sin esto
              el contenido pega a los bordes en móvil. */}
          <div className="min-h-screen bg-[#F8F7F4] px-3 py-5 sm:px-6 sm:py-8 overflow-x-clip">
            <div className="max-w-7xl mx-auto min-w-0">
              <ListingDetailView
                listing={selectedListing}
                backLabel="Volver al sitio"
                onBack={() => {
                  setSelectedListing(null);
                  setView("public");
                }}
              />
            </div>
          </div>
        </Suspense>
      )}
      {view === "login" && (
        <Suspense fallback={<ViewLoader />}>
          <LoginPage
            onLogin={() => setView("dashboard")}
            onBack={() => setView("public")}
          />
        </Suspense>
      )}
      {view === "dashboard" && (
        <Suspense fallback={<ViewLoader />}>
          <DashboardShell onLogout={handleLogout} />
        </Suspense>
      )}
    </div>
  );
}
