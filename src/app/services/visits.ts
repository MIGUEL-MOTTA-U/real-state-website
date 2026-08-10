// visits.ts — tracking anónimo de fichas de inmueble (DEC-006..DEC-010).
//
// Este módulo es el único punto del front que habla con `POST /visits`.
// Es deliberadamente best-effort: la analítica es nice-to-have, nunca
// debe romper la UX. Cualquier error (fetch fallido, localStorage
// bloqueado, listeners ausentes) se traga en silencio.
//
// Decisiones de implementación (no en ADRs):
//  * `getVisitorId` usa `crypto.randomUUID()` y persiste en
//    `localStorage["rs:visitor_id"]`. Si el usuario borra el storage,
//    se genera uno nuevo — cuenta como visitante nuevo. Honesto con
//    el visitante (DEC-008).
//  * `trackListingView` mide el **tiempo visible** (no wall-time): el
//    cronómetro se pausa cuando `document.hidden === true` y se
//    reanuda al volver a `visible`. Si no descontáramos el tiempo
//    oculto, una pestaña dejada abierta 5 minutos sesgaría la
//    duración con 5 minutos de "atención" que no existió.
//  * `trackListingView` engancha `pagehide` y `visibilitychange`
//    para emitir `view_end` cuando el usuario cierra la pestaña, el
//    navegador o cambia a otra pestaña. El cleanup del `useEffect`
//    del componente cubre solo navegación SPA interna.
//  * `dispose()` es idempotente: si se dispara tanto por el cleanup
//    de React como por `pagehide` (escenarios concurrentes), el
//    `view_end` se emite una sola vez.
//  * `duration_ms` lo calcula el front pero el back lo recalcula por
//    timestamp al emparejar start/end (DEC-009). El front manda su
//    valor como señal útil y el back decide.
import { apiBaseUrl } from "./api";

const VISITOR_ID_KEY = "rs:visitor_id";
const VISITS_PATH = "/visits";

/**
 * Devuelve el UUID del visitante, generándolo y persistiéndolo en
 * localStorage si es la primera vez. Lanza si `localStorage` o
 * `crypto.randomUUID` no están disponibles — las funciones públicas
 * lo envuelven en try/catch.
 */
export function getVisitorId(): string {
  let id = localStorage.getItem(VISITOR_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(VISITOR_ID_KEY, id);
  }
  return id;
}

interface VisitPayload {
  visitor_id: string;
  listing_id: string;
  event_type: "view_start" | "view_end";
  source: "public" | "admin";
  duration_ms?: number;
}

// `send` queda interno. Usa `fetch` con `keepalive: true` y
// `credentials: "omit"` para garantizar entrega sin preflight CORS
// por credenciales (la Lambda no exige Authorization en /visits).
function send(payload: VisitPayload): void {
  const body = JSON.stringify(payload);
  const url = `${apiBaseUrl()}${VISITS_PATH}`;

  void fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
    credentials: "omit",
  }).catch(() => {
    // intentionally silent — DEC-010
  });
}

/**
 * Emite un evento de apertura de ficha. No bloquea: devuelve void.
 * Usado internamente por `trackListingView`; queda público por si
 * un consumidor quiere emitir start sin tracking de duración.
 */
export function emitViewStart(listingId: string): void {
  try {
    send({
      visitor_id: getVisitorId(),
      listing_id: listingId,
      event_type: "view_start",
      source: "public",
    });
  } catch {
    // intentionally silent — DEC-010
  }
}

/**
 * Emite un evento de cierre de ficha con la duración en ms.
 * Usado internamente por `trackListingView`. Queda público por
 * simetría y para forzar un `view_end` desde lógica externa si
 * fuera necesario en el futuro.
 */
export function emitViewEnd(listingId: string, durationMs: number): void {
  try {
    send({
      visitor_id: getVisitorId(),
      listing_id: listingId,
      event_type: "view_end",
      source: "public",
      duration_ms: durationMs > 0 ? Math.round(durationMs) : undefined,
    });
  } catch {
    // intentionally silent — DEC-010
  }
}

// ─── Tracking con duración real y resiliencia a cierre de pestaña ──────────

export interface TrackingHandle {
  /** Emite `view_end` con la duración acumulada y desregistra listeners. */
  dispose: () => void;
}

/**
 * Inicia el tracking de una ficha de inmueble. Devuelve un handle
 * cuyo `dispose()` emite el `view_end` y desengancha los listeners.
 *
 * Diseñado para vivir dentro de un `useEffect`:
 *
 *   useEffect(() => {
 *     const t = trackListingView(listing.listing_id);
 *     return () => t.dispose();
 *   }, [listing.listing_id]);
 *
 * Comportamiento clave:
 *  - Mide **tiempo visible**: pausa cuando `document.hidden` es `true`
 *    (cambio de pestaña, minimizar) y reanuda al volver. Importante:
 *    `visibilitychange→hidden` **no** emite `view_end` — solo pausa.
 *    Si emitiéramos al primer cambio de pestaña, perderíamos el
 *    tiempo residual si el usuario vuelve.
 *  - `pagehide` (cierre de pestaña / recarga / BFCache eviction)
 *    emite `view_end` con la duración acumulada hasta ese momento.
 *  - `dispose()` es idempotente: si se dispara tanto por el cleanup
 *    de React como por `pagehide`, el `view_end` se emite una vez.
 *  - Si `document`/`performance` no están disponibles (SSR, test
 *    sin stubs), devuelve un handle no-op sin lanzar.
 */
export function trackListingView(listingId: string): TrackingHandle {
  if (typeof document === "undefined" || typeof performance === "undefined") {
    return { dispose: () => {} };
  }

  let disposed = false;
  // Acumulador de milisegundos visibles. Crece solo mientras la
  // pestaña está visible. `accumulated + (performance.now() -
  // segmentStart)` cuando visible da la duración viva.
  let accumulated = 0;
  let segmentStart = performance.now();
  let visible = !document.hidden;
  if (!visible) segmentStart = performance.now();

  emitViewStart(listingId);

  const endVisit = () => {
    if (disposed) return;
    disposed = true;
    // Sumar el último segmento si seguía visible.
    if (visible) {
      accumulated += performance.now() - segmentStart;
      visible = false;
    }
    emitViewEnd(listingId, accumulated);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", onPageHide);
  };

  const onVisibility = () => {
    const isHidden = document.hidden;
    if (isHidden && visible) {
      // Visible → oculto: pausa. No emitimos view_end; si el usuario
      // vuelve, seguimos contando desde el último segmentStart.
      accumulated += performance.now() - segmentStart;
      visible = false;
    } else if (!isHidden && !visible && !disposed) {
      // Oculto → visible: reanuda.
      segmentStart = performance.now();
      visible = true;
    }
  };

  const onPageHide = () => {
    endVisit();
  };

  document.addEventListener("visibilitychange", onVisibility);
  // `pagehide` es más confiable que `beforeunload` en navegadores
  // modernos (no se omite en BFCache, llega en recargas y cierres).
  window.addEventListener("pagehide", onPageHide);

  return { dispose: endVisit };
}
