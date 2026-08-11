import { useEffect, useState } from "react";
import {
  ArrowLeft, MapPin, Maximize2, X,
  Phone, MessageCircle, Mail, Calendar, Hash, Building2,
  Tag, Layers, ChevronLeft, ChevronRight, Eye, Home,
} from "lucide-react";
import type { ApiListing } from "../services/types";
import {
  displayPrice,
  listingPriceItems,
  labelFor,
  OPERATION_TYPE_LABELS,
  PROPERTY_TYPE_LABELS,
  PUBLICATION_STATUS_LABELS,
  CLASSIFICATION_LABELS,
} from "../services/mappers";
import { whatsappHref, toAgentProfile } from "../services/profile";
import { useAgentProfileState } from "../hooks/useAgentProfile";
import { AgentAvatar } from "./AgentAvatar";
import {
  listingAmenities,
  listingFacts,
  listingLocationString,
  listingPhotos,
  listingStructure,
} from "./listingDetailHelpers";
import { trackListingView } from "../services/visits";

interface ListingDetailViewProps {
  listing: ApiListing;
  onBack: () => void;
  /** Label for the back button. Defaults to "Volver al listado". */
  backLabel?: string;
}

const PLACEHOLDER_IMG =
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1600&h=900&fit=crop&auto=format";

function statusBadgeClass(status: string) {
  if (status === "published") return "bg-green-100 text-green-800";
  if (status === "draft") return "bg-[#E8E4DB] text-[#6B7280]";
  if (status === "archived") return "bg-gray-100 text-gray-500";
  return "bg-gray-100 text-gray-700";
}

function operationBadgeClass(op: string) {
  if (op === "Venta") return "bg-[#0B1F3A] text-white";
  if (op === "Arriendo") return "bg-[#1F2937] text-white";
  if (op === "Venta y Arriendo") return "bg-[#C9A84C] text-[#0B1F3A]";
  return "bg-gray-200 text-gray-800";
}

/**
 * Vista detalle de un inmueble, estilo portal inmobiliario:
 *  - galería con thumbnails + lightbox con zoom
 *  - ficha técnica completa (áreas, distribución, estructura, ubicación)
 *  - amenidades, tags del proveedor, descripción larga
 *  - CTAs de contacto (WhatsApp / Llamar / Email) del agente configurado
 *
 * No usa librerías nuevas: zoom con CSS transform controlado por estado.
 */
export function ListingDetailView({ listing, onBack, backLabel = "Volver al listado" }: ListingDetailViewProps) {
  const safePhotos = listingPhotos(listing, PLACEHOLDER_IMG);
  const amenities = listingAmenities(listing);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState({ open: false, x: 50, y: 50, scale: 1 });

  const { profile } = useAgentProfileState();
  // El detalle del panel no siempre tiene el perfil cargado: se hace
  // un fallback al campo commercial.* del propio listing.
  const agent = profile.name
    ? profile
    : toAgentProfile({
        id: "",
        name: listing.commercial?.agent_name ?? "",
        email: listing.commercial?.email ?? "",
        phone: listing.commercial?.phone ?? "",
        whatsapp_link: listing.commercial?.whatsapp_link ?? "",
        office_name: listing.commercial?.office_name ?? "",
        office_hours: listing.commercial?.office_hours ?? "",
      } as never);
  const waLink = whatsappHref(agent);
  const telLink = agent.phone ? `tel:${agent.phone.replace(/[^\d+]/g, "")}` : "";
  const mailLink = agent.email ? `mailto:${agent.email}` : "";

  const op = labelFor(OPERATION_TYPE_LABELS, listing.operation_type);
  const type = labelFor(PROPERTY_TYPE_LABELS, listing.property_type);
  const classification = labelFor(CLASSIFICATION_LABELS, listing.classification);
  const status = labelFor(PUBLICATION_STATUS_LABELS, listing.publication_status);
  const prices = listingPriceItems(listing);

  // Si cambia el listing resetea el índice activo y la luz.
  useEffect(() => {
    setActiveIndex(0);
    setLightboxOpen(false);
    setZoom({ open: false, x: 50, y: 50, scale: 1 });
  }, [listing.listing_id]);

  // Tracking anónimo de la ficha (DEC-006..DEC-010). Mide el tiempo
  // visible real: pausa cuando la pestaña está oculta (cambio de
  // pestaña, minimizar) y emite view_end al cerrar pestaña/navegador
  // o al desmontar. El cleanup del useEffect cubre la navegación
  // SPA interna; los listeners de `pagehide`/`visibilitychange`
  // cubren el resto.
  useEffect(() => {
    const tracker = trackListingView(listing.listing_id);
    return () => tracker.dispose();
  }, [listing.listing_id]);

  // Cerrar lightbox con ESC y navegar con flechas.
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setActiveIndex((i) => (i + 1) % safePhotos.length);
        setZoom({ open: false, x: 50, y: 50, scale: 1 });
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((i) => (i - 1 + safePhotos.length) % safePhotos.length);
        setZoom({ open: false, x: 50, y: 50, scale: 1 });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, safePhotos.length]);

  const mainPhoto = safePhotos[activeIndex] ?? PLACEHOLDER_IMG;

  const handleZoomClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (!zoom.open) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setZoom({ open: true, x, y, scale: 2.2 });
    } else {
      setZoom({ open: false, x: 50, y: 50, scale: 1 });
    }
  };

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Header con volver + título */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-[#6B7280] hover:text-[#0B1F3A] text-sm transition-colors"
        >
          <ArrowLeft size={14} /> {backLabel}
        </button>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-1 ${statusBadgeClass(listing.publication_status)}`}>
            {status}
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* ── COLUMNA IZQUIERDA: GALERÍA + DESCRIPCIÓN ── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Galería principal */}
          <div className="bg-white border border-[#E8E4DB]">
            <div
              className="relative bg-[#0B1F3A] cursor-zoom-in overflow-hidden"
              style={{ aspectRatio: "16/9" }}
              onClick={() => setLightboxOpen(true)}
            >
              <img
                src={mainPhoto}
                alt={listing.title}
                className="w-full h-full object-cover"
                loading="eager"
                decoding="async"
              />
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <span className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-1 ${operationBadgeClass(op)}`}>
                  {op}
                </span>

              </div>
              <div className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2 py-1 flex items-center gap-1">
                <Eye size={11} /> {activeIndex + 1} / {safePhotos.length}
              </div>
              <div className="absolute top-3 right-3 hidden sm:flex bg-black/60 text-white text-[10px] px-2 py-1 items-center gap-1">
                <Maximize2 size={11} /> Click para ampliar
              </div>
            </div>

            {/* Thumbnails */}
            {safePhotos.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto">
                {safePhotos.map((p, i) => (
                  <button
                    key={p + i}
                    onClick={() => setActiveIndex(i)}
                    className={`shrink-0 w-20 h-14 border-2 transition-colors ${
                      i === activeIndex ? "border-[#C9A84C]" : "border-transparent hover:border-[#E8E4DB]"
                    }`}
                    aria-label={`Foto ${i + 1}`}
                  >
                    <img src={p} alt="" className="w-full h-full object-cover" loading="lazy" decoding="async" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Descripción */}
          <section className="bg-white border border-[#E8E4DB] p-5">
            <p className="text-[#0B1F3A] text-xs font-semibold uppercase tracking-wide mb-3">Descripción</p>
            <h1
              className="text-[#0B1F3A] leading-tight mb-3 break-words"
              style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.25rem, 4vw, 1.6rem)", fontWeight: 600 }}
            >
              {listing.title || "Inmueble sin título"}
            </h1>
            <p className="text-[#6B7280] text-sm leading-relaxed whitespace-pre-line">
              {listing.description_long || listing.description_short || "Sin descripción disponible."}
            </p>
            {listing.description_short && listing.description_long && listing.description_long !== listing.description_short && (
              <p className="text-[#9CA3AF] text-xs mt-3 italic">{listing.description_short}</p>
            )}
          </section>

          {/* Características (facts) */}
          <section className="bg-white border border-[#E8E4DB] p-5">
            <p className="text-[#0B1F3A] text-xs font-semibold uppercase tracking-wide mb-4 flex items-center gap-2">
              <Layers size={12} /> Características principales
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {listingFacts(listing).map(({ label, value }) => (
                <div key={label} className="bg-[#F8F7F4] px-3 py-2.5">
                  <p className="text-[#9CA3AF] text-[10px] uppercase tracking-wide">{label}</p>
                  <p className="text-[#0B1F3A] text-sm font-semibold mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Estructura */}
          <section className="bg-white border border-[#E8E4DB] p-5">
            <p className="text-[#0B1F3A] text-xs font-semibold uppercase tracking-wide mb-4 flex items-center gap-2">
              <Building2 size={12} /> Estructura y construcción
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {listingStructure(listing).map(({ label, value }) => (
                <div key={label}>
                  <p className="text-[#9CA3AF] text-[10px] uppercase tracking-wide">{label}</p>
                  <p className="text-[#1F2937] text-sm mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Amenidades y tags */}
          {amenities.length > 0 && (
            <section className="bg-white border border-[#E8E4DB] p-5">
              <p className="text-[#0B1F3A] text-xs font-semibold uppercase tracking-wide mb-4 flex items-center gap-2">
                <Tag size={12} /> Amenidades y datos generales
              </p>
              <div className="flex flex-wrap gap-2">
                {amenities.map((t, i) => {
                  const isHighlight =
                    t === "Alberca" || t === "Acepta mascotas";
                  return (
                    <span
                      key={`${t}-${i}`}
                      className={`text-xs px-2.5 py-1 ${
                        isHighlight
                          ? "bg-[#C9A84C]/15 text-[#7a5c1a]"
                          : "bg-[#F0EDE6] text-[#1F2937]"
                      }`}
                    >
                      {t}
                    </span>
                  );
                })}
              </div>
            </section>
          )}

          {/* Ubicación */}
          <section className="bg-white border border-[#E8E4DB] p-5">
            <p className="text-[#0B1F3A] text-xs font-semibold uppercase tracking-wide mb-3 flex items-center gap-2">
              <MapPin size={12} /> Ubicación
            </p>
            <p className="text-[#1F2937] text-sm mb-1">{listingLocationString(listing) || "Ubicación no especificada"}</p>
            {listing.location?.address && (
              <p className="text-[#6B7280] text-xs">{listing.location.address}</p>
            )}
            {listing.media?.has_map && (
              <div className="mt-3 aspect-[16/6] bg-[#F0EDE6] flex items-center justify-center text-[#9CA3AF] text-xs">
                Mapa no disponible en vista previa
              </div>
            )}
          </section>
        </div>

        {/* ── COLUMNA DERECHA: PRECIO + CTAs + AGENTE + META ── */}
        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div className="bg-[#0B1F3A] text-white p-5">
            {prices.length > 1 ? (
              <div className="space-y-3 mb-3">
                {prices.map((price, index) => (
                  <div key={price.label} className={index > 0 ? "pt-2.5 border-t border-white/15" : undefined}>
                    <p className="text-[#C9A84C] text-[10px] font-semibold uppercase tracking-[0.15em]">{price.label}</p>
                    <p
                      className="text-white leading-tight break-words"
                      style={{ fontFamily: "'Playfair Display', serif", fontSize: index === 0 ? "clamp(1.35rem, 5vw, 1.75rem)" : "clamp(1.2rem, 4vw, 1.5rem)", fontWeight: 600 }}
                    >
                      {price.value}
                      {price.suffix && <span className="text-xs text-white/60 font-normal ml-1">{price.suffix}</span>}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <p className="text-[#C9A84C] text-[10px] font-semibold uppercase tracking-[0.15em] mb-1">Precio</p>
                <p
                  className="text-white leading-none mb-3 break-words"
                  style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(1.5rem, 6vw, 2rem)", fontWeight: 600 }}
                >
                  {displayPrice(listing)}
                </p>
              </div>
            )}
            <div className="flex flex-wrap gap-1.5 text-[10px]">
              <span className="px-2 py-1 bg-white/10">{type}</span>
              {classification && <span className="px-2 py-1 bg-white/10">{classification}</span>}
              {listing.features?.has_pool && <span className="px-2 py-1 bg-[#C9A84C] text-[#0B1F3A]">Piscina</span>}
            </div>
            {listing.pricing?.admin_fee ? (
              <p className="text-white/50 text-xs mt-3">Administración: {`$${listing.pricing.admin_fee.toLocaleString("es-CO")}`}</p>
            ) : null}
          </div>

          <div className="bg-white border border-[#E8E4DB] p-4 space-y-2">
            <p className="text-[#0B1F3A] text-xs font-semibold uppercase tracking-wide mb-2">Contactar al agente</p>
            {waLink && (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-[#25D366] text-white px-4 py-2.5 text-sm font-semibold hover:bg-[#1da855] transition-colors w-full justify-center"
              >
                <MessageCircle size={14} /> WhatsApp
              </a>
            )}
            {telLink && (
              <a
                href={telLink}
                className="flex items-center gap-2 bg-[#0B1F3A] text-white px-4 py-2.5 text-sm font-semibold hover:bg-[#C9A84C] hover:text-[#0B1F3A] transition-colors w-full justify-center"
              >
                <Phone size={14} /> Llamar
              </a>
            )}
            {mailLink && (
              <a
                href={mailLink}
                className="flex items-center gap-2 border border-[#E8E4DB] text-[#1F2937] px-4 py-2.5 text-sm font-semibold hover:border-[#0B1F3A] transition-colors w-full justify-center"
              >
                <Mail size={14} /> Enviar correo
              </a>
            )}
            {!waLink && !telLink && !mailLink && (
              <p className="text-[#6B7280] text-xs">Configura el perfil del agente para mostrar los datos de contacto.</p>
            )}
          </div>

          {(agent.name || listing.commercial?.agent_name) && (
            <div className="bg-white border border-[#E8E4DB] p-4">
              <div className="flex items-center gap-3">
                <AgentAvatar
                  src={agent.avatarUrl}
                  name={agent.name || listing.commercial?.agent_name}
                  className="w-12 h-12 rounded-full shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[#0B1F3A] text-sm font-semibold truncate">
                    {agent.name || listing.commercial?.agent_name}
                  </p>
                  <p className="text-[#6B7280] text-xs truncate">{agent.officeName || listing.commercial?.office_name || "Agente inmobiliario"}</p>
                </div>
              </div>
              {listing.commercial?.office_hours && (
                <p className="text-[#6B7280] text-xs mt-3 pt-3 border-t border-[#F0EDE6]">
                  Horario: {listing.commercial.office_hours}
                </p>
              )}
            </div>
          )}

          <div className="bg-white border border-[#E8E4DB] p-4 text-[#6B7280] text-xs space-y-1.5">
            <p className="text-[#0B1F3A] text-[10px] font-semibold uppercase tracking-wide mb-2">Ficha técnica</p>
            <p className="flex items-center gap-1.5"><Hash size={11} /> ID: <span className="font-mono text-[#1F2937]">{listing.listing_id}</span></p>
            {listing.external_id && (
              <p className="flex items-center gap-1.5"><Hash size={11} /> Externo: <span className="font-mono text-[#1F2937]">{listing.external_id}</span></p>
            )}
            <p className="flex items-center gap-1.5"><Home size={11} /> {type} · {op}</p>
            <p className="flex items-center gap-1.5"><Calendar size={11} /> Actualizado: {listing.metadata?.updated_at?.slice(0, 10) || "—"}</p>
            {listing.metadata?.source_system && (
              <p className="flex items-center gap-1.5"><Tag size={11} /> Fuente: {listing.metadata.source_system}</p>
            )}
          </div>
        </aside>
      </div>

      {/* ── LIGHTBOX (zoom en pantalla completa) ── */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-label="Galería en pantalla completa"
        >
          <div className="flex items-center justify-between p-4 text-white gap-3">
            <p className="text-sm min-w-0 truncate">
              {activeIndex + 1} / {safePhotos.length}
              {listing.title ? <span className="text-white/40 ml-2">· {listing.title}</span> : null}
            </p>
            <button
              className="text-white/80 hover:text-white p-2"
              onClick={(e) => { e.stopPropagation(); setLightboxOpen(false); }}
              aria-label="Cerrar galería"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center px-12 min-h-0">
            <img
              src={mainPhoto}
              alt={listing.title}
              onClick={(e) => { e.stopPropagation(); handleZoomClick(e); }}
              className="max-w-full max-h-full object-contain cursor-zoom-in select-none"
              style={
                zoom.open
                  ? {
                      transform: `scale(${zoom.scale})`,
                      transformOrigin: `${zoom.x}% ${zoom.y}%`,
                      transition: "transform 200ms ease-out",
                      cursor: "zoom-out",
                    }
                  : { transition: "transform 200ms ease-out" }
              }
              draggable={false}
            />
          </div>
          {safePhotos.length > 1 && (
            <div className="flex items-center justify-center gap-3 p-4 text-white">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((i) => (i - 1 + safePhotos.length) % safePhotos.length);
                  setZoom({ open: false, x: 50, y: 50, scale: 1 });
                }}
                className="p-2 hover:bg-white/10"
                aria-label="Foto anterior"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="flex gap-1.5 max-w-[60vw] overflow-x-auto">
                {safePhotos.map((p, i) => (
                  <button
                    key={p + i}
                    onClick={(e) => { e.stopPropagation(); setActiveIndex(i); setZoom({ open: false, x: 50, y: 50, scale: 1 }); }}
                    className={`shrink-0 w-14 h-10 border-2 ${
                      i === activeIndex ? "border-[#C9A84C]" : "border-transparent hover:border-white/40"
                    }`}
                  >
                    <img src={p} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((i) => (i + 1) % safePhotos.length);
                  setZoom({ open: false, x: 50, y: 50, scale: 1 });
                }}
                className="p-2 hover:bg-white/10"
                aria-label="Siguiente foto"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
