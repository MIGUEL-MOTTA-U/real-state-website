import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emitViewEnd, emitViewStart, getVisitorId } from "../visits";

// ─── Helpers ────────────────────────────────────────────────────────────────

// `visits.ts` corre en navegador; vitest está en Node. Stubeo
// localStorage, navigator y crypto.randomUUID. `fetch` queda sin
// stub global: lo capturamos por espía por test.
function stubBrowser(opts: {
  initialVisitorId?: string | null;
  hasBeacon?: boolean;
  beaconImpl?: (url: string, data: Blob) => boolean;
} = {}) {
  const store = new Map<string, string>();
  // Default: ya hay un visitor_id persistido. Los tests que necesitan
  // "primera visita" pasan `initialVisitorId: null`.
  if (opts.initialVisitorId !== null) {
    store.set("rs:visitor_id", opts.initialVisitorId ?? "v-ya-estaba");
  }

  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });

  const beacon = vi.fn(
    opts.beaconImpl ?? (() => true),
  );
  vi.stubGlobal("navigator", {
    sendBeacon: opts.hasBeacon ? beacon : undefined,
  });

  vi.stubGlobal("crypto", {
    randomUUID: () => "v-new-uuid-from-crypto",
  });

  return { store, beacon };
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
  // Por defecto el back responde 204; los tests que quieren verificar
  // resiliencia sobreescriben.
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
    // No debe sobreescribir el valor original.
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
    const { beacon } = stubBrowser({ hasBeacon: true });
    const spy = mockFetch();

    emitViewStart("listing-123");

    expect(spy).toHaveBeenCalledTimes(1);
    const [url, init] = spy.mock.calls[0];
    expect(url).toBe("http://localhost:8080/visits");
    expect(init.method).toBe("POST");
    expect(init.headers["Content-Type"]).toBe("application/json");
    expect(init.keepalive).toBe(true);
    const body = JSON.parse(init.body);
    expect(body).toEqual({
      visitor_id: "v-ya-estaba",
      listing_id: "listing-123",
      event_type: "view_start",
      source: "public",
    });
    // view_start siempre usa fetch, nunca beacon.
    expect(beacon).not.toHaveBeenCalled();
  });

  it("no incluye duration_ms (el back lo recalcula, DEC-009)", () => {
    stubBrowser({ initialVisitorId: "v-1" });
    const spy = mockFetch();

    emitViewStart("listing-1");

    const body = JSON.parse(spy.mock.calls[0][1].body);
    expect(body).not.toHaveProperty("duration_ms");
  });

  it("falla silenciosamente si fetch rechaza (DEC-010)", () => {
    stubBrowser({ initialVisitorId: "v-1" });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));

    // No debe lanzar.
    expect(() => emitViewStart("listing-1")).not.toThrow();
  });
});

// ─── emitViewEnd ───────────────────────────────────────────────────────────

describe("emitViewEnd", () => {
  it("usa sendBeacon cuando está disponible", () => {
    const { beacon } = stubBrowser({ hasBeacon: true });

    emitViewEnd("listing-1", 4321);

    expect(beacon).toHaveBeenCalledTimes(1);
    const [url, blob] = beacon.mock.calls[0];
    expect(url).toBe("http://localhost:8080/visits");
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe("application/json");
  });

  it("el payload del beacon tiene event_type=view_end y duration_ms", async () => {
    const { beacon } = stubBrowser({ hasBeacon: true });

    emitViewEnd("listing-abc", 9999);

    const blob = beacon.mock.calls[0][1] as Blob;
    const text = await blob.text();
    const body = JSON.parse(text);
    expect(body).toEqual({
      visitor_id: "v-ya-estaba",
      listing_id: "listing-abc",
      event_type: "view_end",
      source: "public",
      duration_ms: 9999,
    });
  });

  it("incluye durationMs en el payload para fallback en el servidor", async () => {
    const { beacon } = stubBrowser({ hasBeacon: true });

    emitViewEnd("listing-1", 4321);

    const blob = beacon.mock.calls[0][1] as Blob;
    const body = JSON.parse(await blob.text());
    expect(body).toHaveProperty("duration_ms", 4321);
  });

  it("cae a fetch con keepalive cuando sendBeacon no está disponible", () => {
    stubBrowser({ hasBeacon: false });
    const spy = mockFetch();

    emitViewEnd("listing-1", 1000);

    expect(spy).toHaveBeenCalledTimes(1);
    const [url, init] = spy.mock.calls[0];
    expect(url).toBe("http://localhost:8080/visits");
    expect(init.method).toBe("POST");
    expect(init.keepalive).toBe(true);
    const body = JSON.parse(init.body);
    expect(body.event_type).toBe("view_end");
  });

  it("cae a fetch cuando sendBeacon devuelve false (cuota excedida)", () => {
    stubBrowser({
      hasBeacon: true,
      beaconImpl: () => false, // sendBeacon falló
    });
    const spy = mockFetch();

    emitViewEnd("listing-1", 1000);

    // Tras el fallo del beacon, debe haber recurrido a fetch.
    expect(spy).toHaveBeenCalledTimes(1);
    expect(JSON.parse(spy.mock.calls[0][1].body).event_type).toBe("view_end");
  });

  it("falla silenciosamente si sendBeacon no existe y fetch rechaza", () => {
    stubBrowser({ hasBeacon: false });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("kaboom")));

    expect(() => emitViewEnd("listing-1", 1000)).not.toThrow();
  });
});
