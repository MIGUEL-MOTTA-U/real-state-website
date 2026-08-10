// visits.ts — tracking anónimo de fichas de inmueble (DEC-006..DEC-010).
//
// Este módulo es el único punto del front que habla con `POST /visits`.
// Es deliberadamente best-effort: la analítica es nice-to-have, nunca
// debe romper la UX. Cualquier error (fetch fallido, sendBeacon no
// disponible, localStorage bloqueado) se traga en silencio.
//
// Decisiones de implementación (no en ADRs):
//  * `getVisitorId` usa `crypto.randomUUID()` y persiste en
//    `localStorage["rs:visitor_id"]`. Si el usuario borra el storage,
//    se genera uno nuevo — cuenta como visitante nuevo. Honesto con
//    el visitante (DEC-008).
//  * `duration_ms` se ignora a propósito. DEC-009 dice que el back
//    recalcula la duración por timestamp al emparejar start/end.
//    El parámetro queda en la firma por simetría con la API pública
//    y para no obligar al caller a calcularlo.
//  * `view_end` prefiere `navigator.sendBeacon` (DEC-010) porque
//    sobrevive a recargas y al unmount; si no está, usa `fetch`
//    con `keepalive: true`.
//  * `view_start` siempre usa `fetch` (sendBeacon tiene un payload
//    límite de 64 KB que no importa acá, pero la latencia de la
//    primera interacción no se nota — el beacon está pensado para
//    eventos de cierre).
import { apiBaseUrl } from "./api";

const VISITOR_ID_KEY = "rs:visitor_id";
const VISITS_PATH = "/visits";

/**
 * Devuelve el UUID del visitante, generándolo y persistiéndolo en
 * localStorage si es la primera vez. Lanza si `localStorage` o
 * `crypto.randomUUID` no están disponibles — `emitViewStart`/`End`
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
}

// `send` queda interno: lo único público es `emitViewStart`/`emitViewEnd`.
// Decide transporte según useBeacon (false → fetch keepalive, true →
// sendBeacon cuando esté disponible; si el beacon rechaza, fallback
// a fetch para no perder el evento — DEC-010, "falla silenciosa"
// admite cualquier camino siempre que la UX no se rompa).
function send(payload: VisitPayload, useBeacon: boolean): void {
  const body = JSON.stringify(payload);
  const url = `${apiBaseUrl()}${VISITS_PATH}`;

  if (
    useBeacon &&
    typeof navigator !== "undefined" &&
    typeof navigator.sendBeacon === "function"
  ) {
    // sendBeacon exige Blob; tipamos el body como JSON para que el
    // controller del back (DisallowUnknownFields + Content-Type check)
    // lo parsee igual que un POST normal. Si el navegador rechaza el
    // beacon (cuota excedida, payload >64 KB), recurrimos a fetch.
    const blob = new Blob([body], { type: "application/json" });
    if (navigator.sendBeacon(url, blob)) {
      return;
    }
  }

  // fetch con keepalive: el navegador encola la petición aunque la
  // página se esté cerrando. La promesa se vacía: las excepciones
  // nunca salen al caller.
  void fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {
    // intentionally silent — DEC-010
  });
}

/**
 * Emite un evento de apertura de ficha. No bloquea: devuelve void.
 * Llamar exactamente una vez al montar la ficha (idealmente dentro
 * de un `useEffect` con deps `[listingId]`).
 */
export function emitViewStart(listingId: string): void {
  try {
    send(
      {
        visitor_id: getVisitorId(),
        listing_id: listingId,
        event_type: "view_start",
        source: "public",
      },
      false,
    );
  } catch {
    // intentionally silent — DEC-010
  }
}

/**
 * Emite un evento de cierre de ficha. `durationMs` se ignora
 * (DEC-009: el back lo recalcula); el parámetro queda en la firma
 * para que el caller no calcule nada y para futuro uso.
 * Llamar en la limpieza del `useEffect`.
 */
export function emitViewEnd(listingId: string, _durationMs: number): void {
  try {
    send(
      {
        visitor_id: getVisitorId(),
        listing_id: listingId,
        event_type: "view_end",
        source: "public",
      },
      true,
    );
  } catch {
    // intentionally silent — DEC-010
  }
}
