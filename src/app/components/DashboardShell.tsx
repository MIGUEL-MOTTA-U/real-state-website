import { useState } from "react";
import {
  LayoutDashboard, Building2, PlusSquare, Settings,
  LogOut, ChevronRight, Search, Menu, BarChart3,
} from "lucide-react";
import { DashboardOverview } from "./DashboardOverview";
import { ListingsTable } from "./ListingsTable";
import { ListingFormView } from "./ListingFormView";
import { ListingDetailView } from "./ListingDetailView";
import { SettingsView } from "./SettingsView";
import { AnalyticsView } from "./AnalyticsView";
import { AgentAvatar } from "./AgentAvatar";
import { useListings } from "../hooks/useListings";
import { useAgentProfile } from "../hooks/useAgentProfile";
import type { ApiListing } from "../services/types";

type DashView =
  | "overview"
  | "listings"
  | "new-listing"
  | "edit-listing"
  | "detail-listing"
  | "settings"
  | "analytics";

interface DashboardShellProps {
  onLogout: () => void;
}

const NAV_ITEMS: { id: DashView; icon: typeof LayoutDashboard; label: string }[] = [
  { id: "overview", icon: LayoutDashboard, label: "Resumen" },
  { id: "listings", icon: Building2, label: "Propiedades" },
  { id: "new-listing", icon: PlusSquare, label: "Nueva propiedad" },
  { id: "analytics", icon: BarChart3, label: "Analítica" },
  { id: "settings", icon: Settings, label: "Configuración" },
];

export function DashboardShell({ onLogout }: DashboardShellProps) {
  const [view, setView] = useState<DashView>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<ApiListing | null>(null);
  const { listings } = useListings();
  const profile = useAgentProfile();

  const countByStatus = (status: string) =>
    String(listings.filter((l) => l.publication_status === status).length);

  const pageTitle: Record<DashView, string> = {
    overview: "Resumen",
    listings: "Propiedades",
    "new-listing": "Nueva propiedad",
    "edit-listing": "Editar propiedad",
    "detail-listing": editingListing?.title || "Detalle de propiedad",
    settings: "Configuración",
    analytics: "Analítica",
  };

  return (
    <div className="flex h-screen bg-[#F8F7F4] overflow-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── SIDEBAR ─────────────────────────────────────── */}
      <aside
        className={`fixed md:relative top-0 left-0 h-full z-40 flex flex-col w-[220px] bg-[#0B1F3A] transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Logo */}
        <div className="p-5 border-b border-white/8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#C9A84C] flex items-center justify-center shrink-0">
              <span className="text-[#0B1F3A] font-black text-xs tracking-tighter">C21</span>
            </div>
            <div>
              <p
                className="text-white text-sm font-semibold leading-none"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {profile.name || "Agente"}
              </p>
              <p className="text-[#C9A84C] text-[10px] mt-0.5">{profile.officeName || "Century 21 Colombia"}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <p className="text-white/30 text-[9px] font-bold uppercase tracking-[0.15em] px-3 py-2 mt-1">
            Panel de control
          </p>
          {NAV_ITEMS.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => { setView(id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-all group ${
                view === id || (id === "listings" && (view === "edit-listing" || view === "detail-listing"))
                  ? "bg-[#C9A84C]/15 text-[#C9A84C] border-l-2 border-[#C9A84C]"
                  : "text-white/60 hover:text-white hover:bg-white/5 border-l-2 border-transparent"
              }`}
            >
              <Icon size={15} />
              <span>{label}</span>
              {(view === id) && <ChevronRight size={11} className="ml-auto text-[#C9A84C]" />}
            </button>
          ))}

          <div className="border-t border-white/8 mt-4 pt-4">
            <p className="text-white/30 text-[9px] font-bold uppercase tracking-[0.15em] px-3 py-2">
              Estado
            </p>
            <div className="px-3 py-2 space-y-2">
              {[
                { label: "Publicadas", val: countByStatus("published"), color: "bg-green-400" },
                { label: "Borradores", val: countByStatus("draft"), color: "bg-amber-400" },
                { label: "Archivadas", val: countByStatus("archived"), color: "bg-gray-400" },
              ].map(({ label, val, color }) => (
                <div key={label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${color}`} />
                    <span className="text-white/50 text-xs">{label}</span>
                  </div>
                  <span className="text-white/70 text-xs font-semibold">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </nav>

        {/* User section */}
        <div className="p-4 border-t border-white/8">
          <button
            type="button"
            onClick={() => { setView("settings"); setSidebarOpen(false); }}
            className="w-full flex items-center gap-2.5 mb-3 text-left rounded-sm p-1 -m-1 hover:bg-white/5 focus:outline-none focus:bg-white/8 transition-colors group"
            title="Ir a Configuración del perfil"
          >
            <AgentAvatar
              src={profile.avatarUrl}
              name={profile.name}
              className="w-8 h-8 rounded-full shrink-0 ring-1 ring-white/10 group-hover:ring-[#C9A84C] transition-all"
              textClass="text-[10px]"
            />
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-semibold truncate group-hover:text-[#C9A84C] transition-colors">
                {profile.name || "Agente"}
              </p>
              <p className="text-white/40 text-[10px] truncate">{profile.headline || "Agente inmobiliario"}</p>
            </div>
            <ChevronRight size={12} className="text-white/30 group-hover:text-[#C9A84C] shrink-0" />
          </button>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2 text-white/50 hover:text-red-400 text-xs py-1.5 transition-colors"
          >
            <LogOut size={12} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* ── MAIN ─────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-[#E8E4DB] px-4 sm:px-6 h-14 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="md:hidden text-[#6B7280] shrink-0 p-1"
              aria-label="Abrir menú"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={18} />
            </button>
            <div className="flex items-center gap-1.5 text-[#6B7280] text-xs min-w-0">
              <span className="shrink-0">Panel</span>
              <ChevronRight size={11} className="shrink-0" />
              <span className="text-[#1F2937] font-medium truncate">{pageTitle[view]}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="hidden md:flex items-center gap-2 border border-[#E8E4DB] px-3 py-1.5 text-[#6B7280]">
              <Search size={12} />
              <input
                placeholder="Buscar propiedades..."
                className="text-xs w-36 focus:outline-none text-[#1F2937] placeholder-[#9CA3AF] bg-transparent"
              />
            </div>

            {/* Avatar */}
            <button
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              onClick={() => setView("settings")}
              title="Ir a Configuración"
            >
              <AgentAvatar
                src={profile.avatarUrl}
                name={profile.name}
                className="w-7 h-7 rounded-full"
                textClass="text-[10px]"
              />
            </button>
          </div>
        </header>

        {/* Content area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {view === "overview" && <DashboardOverview />}
          {view === "listings" && (
            <ListingsTable
              onNewListing={() => { setEditingListing(null); setView("new-listing"); }}
              onEditListing={(listing) => { setEditingListing(listing); setView("edit-listing"); }}
              onViewListing={(listing) => { setEditingListing(listing); setView("detail-listing"); }}
            />
          )}
          {(view === "new-listing" || view === "edit-listing") && (
            <ListingFormView
              listing={view === "edit-listing" ? editingListing : null}
              onBack={() => setView("listings")}
              onSaved={(saved) => setEditingListing(saved)}
            />
          )}
          {view === "detail-listing" && editingListing && (
            <ListingDetailView
              listing={editingListing}
              onBack={() => setView("listings")}
            />
          )}
          {view === "settings" && <SettingsView />}
          {view === "analytics" && <AnalyticsView />}
        </main>
      </div>
    </div>
  );
}
