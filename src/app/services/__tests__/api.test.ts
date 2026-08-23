import { afterEach, describe, expect, it, vi } from "vitest";
import { analyticsApi, ApiError, apiBaseUrl, listingsApi, uploadsApi, usersApi } from "../api";
import { emptyListing } from "../types";

function mockFetch(status: number, body: unknown) {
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

describe("apiBaseUrl", () => {
  it("usa localhost:8080 cuando VITE_API_URL no está definida", () => {
    expect(apiBaseUrl()).toBe("http://localhost:8080");
  });
});

describe("listingsApi", () => {
  it("lista inmuebles desde GET /listings", async () => {
    const listing = { ...emptyListing(), listing_id: "abc", title: "Apto" };
    const spy = mockFetch(200, [listing]);

    const result = await listingsApi.list();

    expect(spy.mock.calls[0][0]).toBe("http://localhost:8080/listings");
    expect(result).toHaveLength(1);
    expect(result[0].listing_id).toBe("abc");
  });

  it("lista inmuebles con parámetros de paginación limit y offset", async () => {
    const listing = { ...emptyListing(), listing_id: "abc", title: "Apto" };
    const spy = mockFetch(200, [listing]);

    const result = await listingsApi.list({ limit: 10, offset: 20 });

    expect(spy.mock.calls[0][0]).toBe("http://localhost:8080/listings?limit=10&offset=20");
    expect(result).toHaveLength(1);
  });

  it("crea un inmueble con POST /listings y cuerpo JSON", async () => {
    const listing = { ...emptyListing(), title: "Nuevo" };
    const spy = mockFetch(201, { ...listing, listing_id: "generated" });

    const created = await listingsApi.create(listing);

    const [url, init] = spy.mock.calls[0];
    expect(url).toBe("http://localhost:8080/listings");
    expect(init.method).toBe("POST");
    expect(init.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(init.body).title).toBe("Nuevo");
    expect(created.listing_id).toBe("generated");
  });

  it("propaga errores estructurados del backend como ApiError", async () => {
    mockFetch(400, { code: "BAD_REQUEST", message: "invalid listing", status: 400 });

    await expect(listingsApi.create(emptyListing())).rejects.toMatchObject({
      name: "ApiError",
      code: "BAD_REQUEST",
      status: 400,
      message: "invalid listing",
    });
  });

  it("maneja respuestas de error sin cuerpo JSON", async () => {
    const response = {
      ok: false,
      status: 502,
      json: () => Promise.reject(new Error("not json")),
    } as unknown as Response;
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));

    await expect(listingsApi.list()).rejects.toBeInstanceOf(ApiError);
    await expect(listingsApi.list()).rejects.toMatchObject({ status: 502, code: "UNKNOWN_ERROR" });
  });

  it("DELETE devuelve void en 204 sin intentar parsear JSON", async () => {
    const response = {
      ok: true,
      status: 204,
      json: () => Promise.reject(new Error("no body")),
    } as unknown as Response;
    const spy = vi.fn().mockResolvedValue(response);
    vi.stubGlobal("fetch", spy);

    await expect(listingsApi.remove("abc")).resolves.toBeUndefined();
    expect(spy.mock.calls[0][0]).toBe("http://localhost:8080/listings/abc");
    expect(spy.mock.calls[0][1]).toMatchObject({ method: "DELETE" });
  });

  it("codifica IDs con caracteres especiales en la URL", async () => {
    const spy = mockFetch(200, emptyListing());
    await listingsApi.get("id con espacios");
    expect(spy.mock.calls[0][0]).toBe("http://localhost:8080/listings/id%20con%20espacios");
  });
});

describe("usersApi", () => {
  it("actualiza el agente con PUT /users/{id}", async () => {
    const spy = mockFetch(200, { id: "u1", name: "Aura" });

    const updated = await usersApi.update("u1", { name: "Aura" });

    const [url, init] = spy.mock.calls[0];
    expect(url).toBe("http://localhost:8080/users/u1");
    expect(init.method).toBe("PUT");
    expect(updated.name).toBe("Aura");
  });
});

describe("uploadsApi", () => {
  it("sube archivos como multipart sin fijar Content-Type manualmente", async () => {
    const spy = mockFetch(201, []);
    const file = new File(["data"], "foto.jpg", { type: "image/jpeg" });

    await uploadsApi.upload("listing_photo", "abc", [file]);

    const [url, init] = spy.mock.calls[0];
    expect(url).toBe("http://localhost:8080/uploads");
    expect(init.method).toBe("POST");
    // El boundary del multipart lo fija el navegador: no debe haber
    // Content-Type manual en la petición.
    expect((init.headers ?? {})["Content-Type"]).toBeUndefined();
    expect(init.body).toBeInstanceOf(FormData);
    const form = init.body as FormData;
    expect(form.get("entity_type")).toBe("listing_photo");
    expect(form.get("entity_id")).toBe("abc");
    expect(form.getAll("files")).toHaveLength(1);
  });
});

describe("analyticsApi", () => {
  it("pide GET /analytics/listings con window=7d", async () => {
    const spy = mockFetch(200, { window: "7d", items: [] });

    const result = await analyticsApi.listListings("7d");

    expect(spy.mock.calls[0][0]).toBe(
      "http://localhost:8080/analytics/listings?window=7d",
    );
    expect(result.window).toBe("7d");
    expect(result.items).toEqual([]);
  });

  it("pide GET /analytics/listings con window=30d", async () => {
    const spy = mockFetch(200, { window: "30d", items: [] });

    await analyticsApi.listListings("30d");

    expect(spy.mock.calls[0][0]).toBe(
      "http://localhost:8080/analytics/listings?window=30d",
    );
  });

  it("mapea la respuesta del back con sus items tal cual", async () => {
    const payload = {
      window: "7d",
      items: [
        {
          listing_id: "l1",
          unique_visitors: 12,
          total_views: 18,
          avg_duration_ms: 3500.5,
          p50_duration_ms: 2000,
          p95_duration_ms: 8000,
        },
        {
          listing_id: "l2",
          unique_visitors: 3,
          total_views: 3,
          avg_duration_ms: 0,
          p50_duration_ms: 0,
          p95_duration_ms: 0,
        },
      ],
    };
    mockFetch(200, payload);

    const result = await analyticsApi.listListings("7d");

    expect(result.items).toHaveLength(2);
    expect(result.items[0]).toMatchObject({
      listing_id: "l1",
      unique_visitors: 12,
      total_views: 18,
      avg_duration_ms: 3500.5,
    });
  });

  it("propaga 401 del guard como ApiError", async () => {
    mockFetch(401, { code: "UNAUTHORIZED", message: "invalid or expired token", status: 401 });

    await expect(analyticsApi.listListings("7d")).rejects.toMatchObject({
      name: "ApiError",
      code: "UNAUTHORIZED",
      status: 401,
    });
  });

  it("propaga 400 por ventana inválida como ApiError", async () => {
    mockFetch(400, { code: "BAD_REQUEST", message: "invalid window", status: 400 });

    await expect(analyticsApi.listListings("7d")).rejects.toMatchObject({
      code: "BAD_REQUEST",
      status: 400,
    });
  });
});
