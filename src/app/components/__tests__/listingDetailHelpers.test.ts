import { describe, expect, it } from "vitest";
import {
  listingAmenities,
  listingFacts,
  listingLocationString,
  listingPhotos,
  listingStructure,
} from "../listingDetailHelpers";
import { emptyListing } from "../../services/types";
import type { ApiListing } from "../../services/types";

function sampleListing(overrides: Partial<ApiListing> = {}): ApiListing {
  const base = emptyListing();
  return {
    ...base,
    listing_id: "l-1",
    title: "Apartamento de Lujo El Poblado",
    property_type: "apartment",
    operation_type: "sale",
    publication_status: "published",
    featured: true,
    location: { ...base.location, city: "Medellín", neighborhood: "El Poblado", stratum: 6 },
    pricing: { ...base.pricing, sale_price: 850000000, currency: "COP" },
    areas: { ...base.areas, built_area_m2: 180 },
    layout: { ...base.layout, bedrooms: 3, bathrooms: 3, parking_spaces: 2 },
    structure: { ...base.structure, year_built: 2020, floor_type: "Porcelanato" },
    media: {
      ...base.media,
      photos: [
        "https://images.unsplash.com/photo-1.jpg",
        "https://images.unsplash.com/photo-2.jpg",
      ],
    },
    ...overrides,
  };
}

const PLACEHOLDER = "https://images.unsplash.com/placeholder.jpg";

describe("listingDetailHelpers", () => {
  it("listingFacts formats areas and counts", () => {
    const facts = listingFacts(sampleListing());
    const by = Object.fromEntries(facts.map((f) => [f.label, f.value]));
    expect(by["Área construída"]).toBe("180 m²");
    expect(by["Habitaciones"]).toBe("3");
    expect(by["Baños"]).toBe("3");
    expect(by["Parqueaderos"]).toBe("2");
    expect(by["Estrato"]).toBe("6");
  });

  it("listingFacts renders em dash for missing values", () => {
    const empty = emptyListing();
    const listing: ApiListing = {
      ...empty,
      listing_id: "l-1",
      areas: empty.areas,
      layout: empty.layout,
      location: { ...empty.location, stratum: 0 },
      structure: empty.structure,
    };
    const facts = listingFacts(listing);
    for (const f of facts) expect(f.value).toBe("—");
  });

  it("listingStructure returns year and floor type", () => {
    const facts = listingStructure(sampleListing());
    const by = Object.fromEntries(facts.map((f) => [f.label, f.value]));
    expect(by["Año de construcción"]).toBe("2020");
    expect(by["Tipo de piso"]).toBe("Porcelanato");
  });

  it("listingLocationString joins non-empty parts with commas", () => {
    const listing = sampleListing({
      location: { ...emptyListing().location, country: "Colombia", state: "Antioquia", city: "Medellín", neighborhood: "El Poblado" },
    });
    expect(listingLocationString(listing)).toBe("El Poblado, Medellín, Antioquia, Colombia");
  });

  it("listingLocationString omits empty parts", () => {
    const listing = sampleListing({
      location: { ...emptyListing().location, city: "Bogotá" },
    });
    expect(listingLocationString(listing)).toBe("Bogotá");
  });

  it("listingAmenities combines booleans and tag arrays", () => {
    const listing = sampleListing({
      features: {
        ...emptyListing().features,
        has_pool: true,
        pets_allowed: false,
        indoor: ["Balcón"],
        outdoor: ["Jardín privado"],
        tags: ["Agua Caliente", "Ascensor"],
      },
    });
    const items = listingAmenities(listing);
    expect(items).toContain("Alberca");
    expect(items).not.toContain("Acepta mascotas");
    expect(items).toContain("Balcón");
    expect(items).toContain("Jardín privado");
    expect(items).toContain("Agua Caliente");
    expect(items).toContain("Ascensor");
  });

  it("listingAmenities filters out empty strings", () => {
    const listing = sampleListing({
      features: {
        ...emptyListing().features,
        tags: ["A", "", "B"],
      },
    });
    const items = listingAmenities(listing);
    expect(items).toContain("A");
    expect(items).toContain("B");
    expect(items).not.toContain("");
  });

  it("listingPhotos returns photos when present", () => {
    const listing = sampleListing();
    expect(listingPhotos(listing, PLACEHOLDER)).toEqual([
      "https://images.unsplash.com/photo-1.jpg",
      "https://images.unsplash.com/photo-2.jpg",
    ]);
  });

  it("listingPhotos falls back to placeholder when empty", () => {
    const listing = sampleListing({ media: { ...emptyListing().media, photos: [] } });
    expect(listingPhotos(listing, PLACEHOLDER)).toEqual([PLACEHOLDER]);
  });

  it("listingPhotos filters out empty URLs", () => {
    const listing = sampleListing({
      media: { ...emptyListing().media, photos: ["", "a", ""] },
    });
    expect(listingPhotos(listing, PLACEHOLDER)).toEqual(["a"]);
  });
});
