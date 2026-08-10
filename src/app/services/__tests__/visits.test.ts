import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  emitViewEnd,
  emitViewStart,
  getVisitorId,
  trackListingView,
} from "../visits";

// ─── Helpers ────────────────────────────────────────────────────────────────

// `visits.ts` corre en navegador; vitest está en Node. Stubeamos
// `localStorage`, `navigator`, `crypto`, `document` (con `hidden`
// mutable y `addEventListener`/`removeEventListener`), `window` y
// `performance` (con un reloj que el test puede avanzar).
function stubBrowser(
  opts: {
    initialVisitorId?: string | null;
    hasBeacon?: boolean;
    beaconImpl?: (url: string, data: Blob) => boolean;
    startHidden?: boolean;
    now?: number;
  } = {},
) {
  const store = new Map<string, string>();
  if (opts.initialVisitorId !== null) {
    store.set("rs:visitor_id", opts.initialVisitorId ?? "v-ya-estaba");
  }

  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });

  const beacon = vi.fn(opts.beaconImpl ?? (() => true));
  vi.stubGlobal("navigator", {
    sendBeacon: opts.hasBeacon ? beacon : undefined,
  });

  vi.stubGlobal("crypto", {
    randomUUID: () => "v-new-uuid-from-crypto",
  });

  // Reloj mutable para los tests de trackListingView. `advance(ms)`
  // suma al reloj interno; `now()` lo lee.
  let clock = opts.now ?? 0;
  const advance = (ms: number) => {
    clock += ms;
  };
  vi.stubGlobal("performance", {
    now: () => clock,
  });

  // `document.hidden` mutable + listeners (addEventListener devuelve
  // void; removeEventListener idem). Los listeners se almacenan
  // para que `trackListingView` los pueda limpiar y para que los
  // tests puedan dispararlos.
  const docListeners = new Map<string, Set<() => void>>();
  vi.stubGlobal("document", {
    get hidden() {
      return docHidden;
    },
    addEventListener(event: string, cb: () => void) {
      if (!docListeners.has(event)) docListeners.set(event, new Set());
      docListeners.get(event)!.add(cb);
    },
    removeEventListener(event: string, cb: () => void) {
      docListeners.get(event)?.delete(cb);
    },
  });
  let docHidden = opts.startHidden ?? false;
  const fireVisibility = () => {
    docListeners.get("visibilitychange")?.forEach((cb) => cb());
  };
  const setHidden = (h: boolean) => {
    docHidden = h;
    fireVisibility();
  };

  // `window` solo necesita `addEventListener`/`removeEventListener`
  // para `pagehide`. Capturamos referencias en un Map paralelo.
  const winListeners = new Map<string, Set<() => void>>();
  vi.stubGlobal("window", {
    addEventListener(event: string, cb: () => void) {
      if (!winListeners.has(event)) winListeners.set(event, new Set());
      winListeners.get(event)!.add(cb);
    },
    removeEventListener(event: string, cb: () => void) {
      winListeners.get(event)?.delete(cb);
    },
  });
  const firePageHide = () => {
    winListeners.get("pagehide")?.forEach((cb) => cb());
  };

  return {
    store,
    beacon,
    advance,
    setHidden,
    firePageHide,
    /** Cantidad de listeners activos. Útil para verificar cleanup. */
    listenerCounts: () => ({
      doc: Array.from(docListeners.values()).reduce((n, s) => n + s.size, 0),
      win: Array.from(winListeners.values()).reduce((n, s) => n + s.size, 0),
    }),
  };
}

function mockFetch(status = 204, body: unknown = null) {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response;
  const spy = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", spy);
  return spy;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

beforeEach(() => {
  mockFetch();
});

// ─── getVisitorId ──────────────────────────────────────────────────────────

describe("getVisitorId", () => {
  it("genera un UUID y lo persiste cuando no hay visitor_id previo", () => {
    const { store } = stubBrowser({ initialVisitorId: null });

    const id = getVisitorId();

    expect(id).toBe("v-new-uuid-from-crypto");
    expect(store.get("rs:visitor_id")).toBe("v-new-uuid-from-crypto");
  });

  it("reutiliza el UUID existente sin volver a generar", () => {
    const { store } = stubBrowser({ initialVisitorId: "v-ya-estaba" });

    const id = getVisitorId();

    expect(id).toBe("v-ya-estaba");
    expect(store.get("rs:visitor_id")).toBe("v-ya-estaba");
  });

  it("devuelve el mismo UUID en llamadas sucesivas", () => {
    const { store } = stubBrowser({ initialVisitorId: null });

    const a = getVisitorId();
    const b = getVisitorId();

    expect(a).toBe(b);
    expect(store.size).toBe(1);
  });
});

// ─── emitViewStart ─────────────────────────────────────────────────────────

describe("emitViewStart", () => {
  it("hace POST a /visits con el cuerpo correcto", () => {
    stubBrowser({ hasBeacon: true });
    const spy = mockFetch();

    emitViewStart("listing-123");

    expect(spy).toHaveBeenCalledTimes(1);
    const [url, init] = spy.mock.calls[0];
    expect(url).toBe("http://localhost:8080/visits");
    expect(init.method).toBe("POST");
    expect(init.headers["Content-Type"]).toBe("application/json");
    expect(init.keepalive).toBe(true);
    expect(init.credentials).toBe("omit");
    const body = JSON.parse(init.body);
    expect(body).toEqual({
      visitor_id: "v-ya-estaba",
      listing_id: "listing-123",
      event_type: "view_start",
      source: "public",
    });
  });

  it("no incluye duration_ms en view_start", () => {
    stubBrowser({ initialVisitorId: "v-1" });
    const spy = mockFetch();

    emitViewStart("listing-1");

    const body = JSON.parse(spy.mock.calls[0][1].body);
    expect(body).not.toHaveProperty("duration_ms");
  });

  it("falla silenciosamente si fetch rechaza (DEC-010)", () => {
    stubBrowser({ initialVisitorId: "v-1" });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));

    expect(() => emitViewStart("listing-1")).not.toThrow();
  });
});

// ─── emitViewEnd ───────────────────────────────────────────────────────────

describe("emitViewEnd", () => {
  it("hace POST a /visits con keepalive, credentials omit y duration_ms", () => {
    stubBrowser({ initialVisitorId: "v-ya-estaba" });
    const spy = mockFetch();

    emitViewEnd("listing-1", 4321);

    expect(spy).toHaveBeenCalledTimes(1);
    const [url, init] = spy.mock.calls[0];
    expect(url).toBe("http://localhost:8080/visits");
    expect(init.method).toBe("POST");
    expect(init.keepalive).toBe(true);
    expect(init.credentials).toBe("omit");
    const body = JSON.parse(init.body);
    expect(body).toEqual({
      visitor_id: "v-ya-estaba",
      listing_id: "listing-1",
      event_type: "view_end",
      source: "public",
      duration_ms: 4321,
    });
  });

  it("falla silenciosamente si fetch rechaza", () => {
    stubBrowser({ initialVisitorId: "v-1" });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("kaboom")));

    expect(() => emitViewEnd("listing-1", 1000)).not.toThrow();
  });
});

// ─── trackListingView ──────────────────────────────────────────────────────

describe("trackListingView", () => {
  it("emite view_start al iniciarse", () => {
    stubBrowser({ initialVisitorId: "v-1" });
    const spy = mockFetch();

    const t = trackListingView("listing-A");
    t.dispose();

    // 1 view_start + 1 view_end = 2 calls.
    expect(spy).toHaveBeenCalledTimes(2);
    const start = JSON.parse(spy.mock.calls[0][1].body);
    const end = JSON.parse(spy.mock.calls[1][1].body);
    expect(start.event_type).toBe("view_start");
    expect(start.listing_id).toBe("listing-A");
    expect(end.event_type).toBe("view_end");
    expect(end.listing_id).toBe("listing-A");
  });

  it("dispose() emite view_end con la duración acumulada", () => {
    const { advance } = stubBrowser({ initialVisitorId: "v-1", now: 0 });
    const spy = mockFetch();

    const t = trackListingView("listing-A");
    advance(2500);
    t.dispose();

    const end = JSON.parse(spy.mock.calls[1][1].body);
    expect(end.event_type).toBe("view_end");
    expect(end.duration_ms).toBe(2500);
  });

  it("dispose() es idempotente — solo emite view_end una vez", () => {
    stubBrowser({ initialVisitorId: "v-1", now: 0 });
    const spy = mockFetch();

    const t = trackListingView("listing-A");
    t.dispose();
    t.dispose();
    t.dispose();

    // 1 view_start + 1 view_end = 2, no 4.
    expect(spy).toHaveBeenCalledTimes(2);
    expect(JSON.parse(spy.mock.calls[1][1].body).event_type).toBe("view_end");
  });

  it("desregistra listeners al dispose() (sin leaks)", () => {
    const env = stubBrowser({ initialVisitorId: "v-1", now: 0 });

    const t = trackListingView("listing-A");
    expect(env.listenerCounts()).toEqual({ doc: 1, win: 1 });

    t.dispose();
    expect(env.listenerCounts()).toEqual({ doc: 0, win: 0 });
  });

  it("visibilitychange→hidden PAUSA el cronómetro (no emite view_end)", () => {
    const { advance, setHidden } = stubBrowser({ initialVisitorId: "v-1", now: 0 });
    const spy = mockFetch();

    const t = trackListingView("listing-A");
    advance(1000); // 1s visible
    setHidden(true); // cambia a oculta → pausa
    advance(5000); // 5s en oculto — NO debe contar
    setHidden(false); // vuelve a visible → reanuda
    advance(500); // 0.5s más visible
    t.dispose();

    expect(spy).toHaveBeenCalledTimes(2); // start + 1 end (no early emit)
    const end = JSON.parse(spy.mock.calls[1][1].body);
    // 1000 (antes de ocultar) + 500 (después de volver) = 1500 ms
    expect(end.duration_ms).toBe(1500);
  });

  it("visibilitychange→hidden→visible alterna correctamente", () => {
    const { advance, setHidden } = stubBrowser({ initialVisitorId: "v-1", now: 0 });
    const spy = mockFetch();

    const t = trackListingView("listing-A");
    advance(200);
    setHidden(true);
    advance(1000);
    setHidden(false);
    advance(300);
    setHidden(true);
    advance(9999);
    t.dispose();

    const end = JSON.parse(spy.mock.calls[1][1].body);
    // Solo se cuentan los segmentos visibles: 200 + 300 = 500 ms.
    expect(end.duration_ms).toBe(500);
  });

  it("pagehide emite view_end y desregistra listeners", () => {
    const { advance, firePageHide, listenerCounts } = stubBrowser({
      initialVisitorId: "v-1",
      now: 0,
    });
    const spy = mockFetch();

    const t = trackListingView("listing-A");
    expect(listenerCounts()).toEqual({ doc: 1, win: 1 });

    advance(3500);
    firePageHide(); // simula cerrar pestaña

    expect(listenerCounts()).toEqual({ doc: 0, win: 0 });
    expect(spy).toHaveBeenCalledTimes(2);
    const end = JSON.parse(spy.mock.calls[1][1].body);
    expect(end.event_type).toBe("view_end");
    expect(end.duration_ms).toBe(3500);

    // El dispose() posterior es idempotente.
    t.dispose();
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it("pagehide antes de dispose() funciona (no requiere doble cleanup)", () => {
    const { advance, firePageHide } = stubBrowser({ initialVisitorId: "v-1", now: 0 });
    const spy = mockFetch();

    const t = trackListingView("listing-A");
    advance(2000);
    firePageHide();
    // El cleanup de React llega después, no debe duplicar.
    t.dispose();

    const endCalls = spy.mock.calls.filter(
      ([, init]) => JSON.parse(init.body).event_type === "view_end",
    );
    expect(endCalls).toHaveLength(1);
  });

  it("si la página arrancó oculta, no cuenta tiempo hasta volver a visible", () => {
    const { advance, setHidden } = stubBrowser({
      initialVisitorId: "v-1",
      startHidden: true,
      now: 0,
    });
    const spy = mockFetch();

    const t = trackListingView("listing-A");
    advance(10000); // todo este tiempo fue en oculto
    setHidden(false);
    advance(800);
    t.dispose();

    const end = JSON.parse(spy.mock.calls[1][1].body);
    expect(end.duration_ms).toBe(800);
  });

  it("devuelve un handle no-op si document/performance no existen (SSR)", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    });
    vi.stubGlobal("navigator", { sendBeacon: undefined });
    vi.stubGlobal("crypto", { randomUUID: () => "x" });
    // No stubeamos document ni performance: simula entorno sin DOM.
    const t = trackListingView("listing-A");
    expect(() => t.dispose()).not.toThrow();
  });

  it("no emite view_end si fetch rechaza (DEC-010)", () => {
    stubBrowser({ initialVisitorId: "v-1", now: 0 });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));

    const t = trackListingView("listing-A");
    expect(() => t.dispose()).not.toThrow();
  });
});