import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Eye,
  Loader2,
  RefreshCw,
  Timer,
  Users,
} from "lucide-react";
import { analyticsApi, ApiError } from "../services/api";
import { useListings } from "../hooks/useListings";
import type {
  AnalyticsWindow,
  ApiListingVisitStats,
} from "../services/types";

const WINDOWS: { id: AnalyticsWindow; label: string }[] = [
  { id: "7d", label: "Últimos 7 días" },
  { id: "30d", label: "Últimos 30 días" },
];

/**
 * Panel de analítica de visitas. Muestra el ranking de inmuebles más
 * vistos en la ventana seleccionada (P-021). El endpoint requiere JWT
 * — el `Authorization: Bearer` lo adjunta automáticamente `request()`
 * en `api.ts`.
 *
 * Cruza los `listing_id` que devuelve el back con los listings del
 * panel para mostrar el título en vez del ID crudo. Si el listing ya
 * fue borrado en el back, la fila muestra "Inmueble eliminado".
 */
export function AnalyticsView() {
  const { listings: allListings } = useListings();
  const [windowSel, setWindowSel] = useState<AnalyticsWindow>("7d");
  const [items, setItems] = useState<ApiListingVisitStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Trigger manual para "Reintentar" sin tocar la ventana actual.
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    analyticsApi
      .listListings(windowSel)
      .then((res) => {
        if (cancelled) return;
        setItems(res.items ?? []);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof ApiError
            ? `${err.message} (${err.code})`
            : err instanceof Error
              ? err.message
              : "Error desconocido",
        );
        setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [windowSel, reloadTick]);

  function handleRetry() {
    setError(null);
    setReloadTick((n) => n + 1);
  }

  const titleByListingId = useMemo(() => {
    const map = new Map<string, string>();
    for (const l of allListings) {
      if (l.listing_id) map.set(l.listing_id, l.title || l.listing_id);
    }
    return map;
  }, [allListings]);

  // KPIs en una sola pasada sobre los items ya cargados.
  const kpis = useMemo(() => {
    let views = 0;
    let visitors = 0;
    let withDuration = 0;
    let durationSum = 0;
    for (const it of items) {
      views += it.total_views;
      visitors += it.unique_visitors;
      if (it.avg_duration_ms > 0) {
        withDuration += 1;
        durationSum += it.avg_duration_ms;
      }
    }
    return {
      views,
      visitors,
      ranked: items.length,
      avgDurationAcrossRanked:
        withDuration > 0 ? Math.round(durationSum / withDuration) : 0,
    };
  }, [items]);

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* ── HEADER: título + selector de ventana ── */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
        <div>
          <p
            className="text-[#0B1F3A] leading-none mb-1"
            style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.75rem", fontWeight: 600 }}
          >
            Analítica de visitas
          </p>
          <p className="text-[#6B7280] text-xs">
            Ranking de inmuebles más vistos por visitantes anónimos. Datos
            actualizados al abrir esta vista.
          </p>
        </div>

        <div className="flex items-center gap-1 border border-[#E8E4DB] p-1 bg-white overflow-x-auto max-w-full">
          {WINDOWS.map(({ id, label }) => {
            const active = windowSel === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setWindowSel(id)}
                className={`shrink-0 px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#0B1F3A] text-white"
                    : "text-[#6B7280] hover:text-[#0B1F3A]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── KPI ROW ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <KpiCard
          icon={Eye}
          label="Vistas totales"
          value={kpis.views}
          color="bg-[#0B1F3A]"
          iconColor="text-[#C9A84C]"
        />
        <KpiCard
          icon={Users}
          label="Visitantes únicos"
          value={kpis.visitors}
          color="bg-[#C9A84C]"
          textColor="text-[#0B1F3A]"
          iconColor="text-[#0B1F3A]"
        />
        <KpiCard
          icon={BarChart3}
          label="Inmuebles en ranking"
          value={kpis.ranked}
          color="bg-[#1F2937]"
          iconColor="text-white"
        />
        <KpiCard
          icon={Timer}
          label="Duración media"
          value={formatDuration(kpis.avgDurationAcrossRanked)}
          color="bg-[#0B1F3A]"
          textColor="text-white"
          iconColor="text-[#C9A84C]"
        />
      </div>

      {/* ── ERROR ── */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 mb-4 flex items-center gap-2 text-sm">
          <AlertTriangle size={14} className="shrink-0" />
          <span>{error}</span>
          <button
            type="button"
            onClick={handleRetry}
            className="ml-auto underline text-xs flex items-center gap-1"
            title="Reintentar"
          >
            <RefreshCw size={11} /> Reintentar
          </button>
        </div>
      )}

      {/* ── RANKING TABLE ── */}
      <div className="bg-white border border-[#E8E4DB]">
        <div className="px-5 py-3 border-b border-[#E8E4DB] flex items-center justify-between">
          <p className="text-[#0B1F3A] text-xs font-semibold uppercase tracking-wide">
            Ranking de inmuebles
          </p>
          {loading && (
            <span className="flex items-center gap-1.5 text-[#6B7280] text-[10px]">
              <Loader2 size={11} className="animate-spin" /> Cargando…
            </span>
          )}
        </div>

        {items.length === 0 && !loading && !error && (
          <div className="px-5 py-12 text-center">
            <BarChart3 size={28} className="mx-auto text-[#9CA3AF] mb-3" />
            <p className="text-[#6B7280] text-sm">
              Aún no hay visitas registradas en esta ventana.
            </p>
            <p className="text-[#9CA3AF] text-xs mt-1">
              Las visitas se acumulan a medida que los visitantes abren las
              fichas de los inmuebles.
            </p>
          </div>
        )}

        {items.length > 0 && (
          <>
            {/* Ranking móvil */}
            <div className="md:hidden divide-y divide-[#F0EDE6]">
              {items.map((row, i) => {
                const title = titleByListingId.get(row.listing_id);
                const unknown = title === undefined;
                return (
                  <div key={row.listing_id} className="px-4 py-3 flex gap-3">
                    <span className="text-[#9CA3AF] font-mono text-xs shrink-0 pt-0.5">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      {unknown ? (
                        <p className="text-[#9CA3AF] italic text-xs" title={row.listing_id}>
                          Inmueble eliminado
                        </p>
                      ) : (
                        <p className="text-[#0B1F3A] font-medium text-sm leading-snug break-words">{title}</p>
                      )}
                      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <p className="text-[#9CA3AF] text-[10px] uppercase">Vistas</p>
                          <p className="text-[#0B1F3A] font-semibold">{row.total_views}</p>
                        </div>
                        <div>
                          <p className="text-[#9CA3AF] text-[10px] uppercase">Visitantes</p>
                          <p className="text-[#1F2937] font-medium">{row.unique_visitors}</p>
                        </div>
                        <div>
                          <p className="text-[#9CA3AF] text-[10px] uppercase">Media</p>
                          <p className="text-[#0B1F3A] font-medium tabular-nums">{formatDuration(Math.round(row.avg_duration_ms))}</p>
                        </div>
                        <div>
                          <p className="text-[#9CA3AF] text-[10px] uppercase">p50 / p95</p>
                          <p className="text-[#0B1F3A] font-medium tabular-nums">
                            {formatDuration(row.p50_duration_ms)} / {formatDuration(row.p95_duration_ms)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Ranking desktop */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[#6B7280] text-[10px] uppercase tracking-wide">
                  <th className="px-5 py-2 text-left font-semibold">#</th>
                  <th className="px-5 py-2 text-left font-semibold">Inmueble</th>
                  <th className="px-5 py-2 text-right font-semibold">Vistas</th>
                  <th className="px-5 py-2 text-right font-semibold">Visitantes</th>
                  <th className="px-5 py-2 text-right font-semibold">p50</th>
                  <th className="px-5 py-2 text-right font-semibold">p95</th>
                  <th className="px-5 py-2 text-right font-semibold">Media</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row, i) => {
                  const title = titleByListingId.get(row.listing_id);
                  const unknown = title === undefined;
                  return (
                    <tr
                      key={row.listing_id}
                      className="border-t border-[#F0EDE6] hover:bg-[#F8F7F4] transition-colors"
                    >
                      <td className="px-5 py-2.5 text-[#9CA3AF] font-mono text-xs">
                        {String(i + 1).padStart(2, "0")}
                      </td>
                      <td className="px-5 py-2.5">
                        {unknown ? (
                          <span
                            className="text-[#9CA3AF] italic text-xs"
                            title={row.listing_id}
                          >
                            Inmueble eliminado
                          </span>
                        ) : (
                          <span className="text-[#0B1F3A] font-medium">
                            {title}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-2.5 text-right text-[#0B1F3A] font-semibold">
                        {row.total_views}
                      </td>
                      <td className="px-5 py-2.5 text-right text-[#1F2937]">
                        {row.unique_visitors}
                      </td>
                      <td className="px-5 py-2.5 text-right text-[#0B1F3A] font-medium tabular-nums">
                        {formatDuration(row.p50_duration_ms)}
                      </td>
                      <td className="px-5 py-2.5 text-right text-[#0B1F3A] font-medium tabular-nums">
                        {formatDuration(row.p95_duration_ms)}
                      </td>
                      <td className="px-5 py-2.5 text-right text-[#0B1F3A] font-semibold tabular-nums">
                        {formatDuration(Math.round(row.avg_duration_ms))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>

      <p className="text-[#6B7280] text-[10px] mt-3">
        Las duraciones se calculan emparejando eventos de apertura y
        cierre dentro de una ventana de 30 minutos por visitante
        (DEC-009). Las duraciones p50 y p95 son percentiles 50 y 95.
      </p>
    </div>
  );
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function KpiCard({
  icon: Icon,
  label,
  value,
  color,
  textColor = "text-white",
  iconColor,
}: {
  icon: typeof Eye;
  label: string;
  value: number | string;
  color: string;
  textColor?: string;
  iconColor: string;
}) {
  return (
    <div className={`${color} ${textColor} p-4 flex items-center gap-3 border border-[#E8E4DB]/40 shadow-xs`}>
      <div className={`${iconColor} bg-black/10 p-2 rounded-xs`}>
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wide font-semibold opacity-85 leading-none">
          {label}
        </p>
        <p
          className="text-xl font-bold leading-tight mt-1 tabular-nums truncate"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

/**
 * Formatea milisegundos a una cadena corta: `1.2s`, `850ms`, `1m 4s`.
 * Decisión: el back devuelve `avg_duration_ms` y los percentiles ya
 * redondeados a ms enteros. Esta función es la única UX de duración.
 */
function formatDuration(ms: number): string {
  if (!ms || ms <= 0) return "—";
  if (ms < 1000) return `${ms} ms`;
  const seconds = ms / 1000;
  if (seconds < 60) {
    // 1 decimal hasta 10s, sin decimales después.
    return seconds < 10
      ? `${seconds.toFixed(1)} s`
      : `${Math.round(seconds)} s`;
  }
  const minutes = Math.floor(seconds / 60);
  const remSec = Math.round(seconds - minutes * 60);
  return `${minutes}m ${remSec}s`;
}