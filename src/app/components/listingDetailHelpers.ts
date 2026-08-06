import type { ApiListing } from "../services/types";

/** Filas de "Características principales" del detalle de un inmueble. */
export interface FactRow {
  label: string;
  value: string;
}

export function listingFacts(listing: ApiListing): FactRow[] {
  const a = listing.areas ?? {};
  const l = listing.layout ?? {};
  return [
    { label: "Área construída", value: a.built_area_m2 ? `${a.built_area_m2} m²` : "—" },
    { label: "Área privada", value: a.private_area_m2 ? `${a.private_area_m2} m²` : "—" },
    { label: "Área de lote", value: a.lot_area_m2 ? `${a.lot_area_m2} m²` : "—" },
    { label: "Habitaciones", value: l.bedrooms ? String(l.bedrooms) : "—" },
    { label: "Baños", value: l.bathrooms ? String(l.bathrooms) : "—" },
    { label: "Medios baños", value: l.half_bathrooms ? String(l.half_bathrooms) : "—" },
    { label: "Parqueaderos", value: l.parking_spaces ? String(l.parking_spaces) : "—" },
    { label: "Ambientes", value: l.rooms ? String(l.rooms) : "—" },
    { label: "Piso del apartamento", value: l.unit_floor ? String(l.unit_floor) : "—" },
    { label: "Estrato", value: listing.location?.stratum ? String(listing.location.stratum) : "—" },
  ];
}

export function listingStructure(listing: ApiListing): FactRow[] {
  const s = listing.structure ?? {};
  return [
    { label: "Año de construcción", value: s.year_built ? String(s.year_built) : "—" },
    { label: "Antigüedad", value: s.age_years ? `${s.age_years} años` : "—" },
    { label: "Calidad constructiva", value: s.construction_quality || "—" },
    { label: "Estado de conservación", value: s.conservation_status || "—" },
    { label: "Tipo de piso", value: s.floor_type || "—" },
    { label: "Tipo de terreno", value: s.terrain_type || "—" },
    { label: "Tipo de estructura", value: s.structure_type || "—" },
    { label: "Niveles construidos", value: s.built_levels ? String(s.built_levels) : "—" },
  ];
}

export function listingLocationString(listing: ApiListing): string {
  const l = listing.location ?? {};
  return [l.neighborhood, l.city, l.state, l.country].filter(Boolean).join(", ");
}

export function listingAmenities(listing: ApiListing): string[] {
  const f = listing.features ?? {};
  const items: string[] = [];
  if (f.has_pool) items.push("Alberca");
  if (f.pets_allowed) items.push("Acepta mascotas");
  for (const t of [
    ...(f.indoor ?? []),
    ...(f.outdoor ?? []),
    ...(f.commercial ?? []),
    ...(f.project ?? []),
    ...(f.tags ?? []),
  ]) {
    if (t) items.push(t);
  }
  return items;
}

export function listingPhotos(listing: ApiListing, placeholder: string): string[] {
  const photos = (listing.media?.photos ?? []).filter(Boolean);
  return photos.length > 0 ? photos : [placeholder];
}
