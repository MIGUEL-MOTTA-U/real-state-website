import React, { useState } from "react";
import { Search, MapPin, Home, DollarSign, ChevronDown } from "lucide-react";

export interface SearchCriteria {
  operation: "buy" | "rent";
  location: string;
  propertyType: string;
  priceRange: string;
}

export interface HeroSearchBarProps {
  className?: string;
  style?: React.CSSProperties;
  onSearch?: (criteria: SearchCriteria) => void;
  faded?: boolean;
}

export function HeroSearchBar({
  className = "",
  style,
  onSearch,
  faded = false,
}: HeroSearchBarProps) {
  const [operation, setOperation] = useState<"buy" | "rent">("buy");
  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("all");
  const [priceRange, setPriceRange] = useState("all");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({
        operation,
        location,
        propertyType,
        priceRange,
      });
    }
  };

  return (
    <div
      className={`w-full max-w-5xl mx-auto transition-all duration-300 ease-out ${
        faded ? "opacity-0 -translate-y-8 pointer-events-none" : "opacity-100 translate-y-0"
      } ${className}`}
      style={style}
      role="search"
      aria-label="Búsqueda de propiedades de lujo"
    >
      <div
        className="rounded-2xl p-3 sm:p-5 shadow-2xl backdrop-blur-md transition-shadow duration-300"
        style={{
          backgroundColor: "rgba(37, 37, 38, 0.82)",
          border: "1px solid rgba(190, 175, 135, 0.28)",
          boxShadow: "0 20px 40px -15px rgba(0, 0, 0, 0.6), 0 0 25px rgba(190, 175, 135, 0.08)",
        }}
      >
        {/* Selector de Operación (Tabs integrados) */}
        <div className="flex items-center gap-2 mb-3 sm:mb-4 px-1">
          <button
            type="button"
            onClick={() => setOperation("buy")}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wider uppercase transition-all duration-200 ${
              operation === "buy"
                ? "bg-[#BEAF87] text-[#252526] shadow-sm shadow-[#BEAF87]/30"
                : "text-[#E6E7E8] hover:text-white hover:bg-white/5"
            }`}
          >
            Comprar
          </button>
          <button
            type="button"
            onClick={() => setOperation("rent")}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold tracking-wider uppercase transition-all duration-200 ${
              operation === "rent"
                ? "bg-[#BEAF87] text-[#252526] shadow-sm shadow-[#BEAF87]/30"
                : "text-[#E6E7E8] hover:text-white hover:bg-white/5"
            }`}
          >
            Arrendar
          </button>
        </div>

        {/* Formulario de Búsqueda */}
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-3 items-center">
          {/* Ubicación */}
          <div className="md:col-span-4 relative flex items-center bg-[#343A40]/60 hover:bg-[#343A40]/80 border border-[#BEAF87]/20 rounded-xl px-3.5 py-2.5 transition-colors focus-within:border-[#BEAF87] focus-within:ring-1 focus-within:ring-[#BEAF87]/40">
            <MapPin size={18} className="text-[#BEAF87] shrink-0 mr-2.5" />
            <div className="flex flex-col flex-1 min-w-0">
              <label htmlFor="search-location" className="text-[10px] font-semibold text-[#BEAF87] uppercase tracking-widest leading-none mb-1">
                Ubicación
              </label>
              <input
                id="search-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ciudad, zona o barrio..."
                className="bg-transparent text-[#FFFFFF] placeholder-[#E6E7E8]/60 text-xs sm:text-sm focus:outline-none w-full truncate font-normal leading-tight"
              />
            </div>
          </div>

          {/* Tipo de Inmueble */}
          <div className="md:col-span-3 relative flex items-center bg-[#343A40]/60 hover:bg-[#343A40]/80 border border-[#BEAF87]/20 rounded-xl px-3.5 py-2.5 transition-colors focus-within:border-[#BEAF87] focus-within:ring-1 focus-within:ring-[#BEAF87]/40">
            <Home size={18} className="text-[#BEAF87] shrink-0 mr-2.5" />
            <div className="flex flex-col flex-1 min-w-0">
              <label htmlFor="search-property-type" className="text-[10px] font-semibold text-[#BEAF87] uppercase tracking-widest leading-none mb-1">
                Tipo de Inmueble
              </label>
              <div className="relative flex items-center">
                <select
                  id="search-property-type"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="bg-transparent text-[#FFFFFF] text-xs sm:text-sm focus:outline-none w-full appearance-none pr-5 cursor-pointer font-normal leading-tight"
                >
                  <option value="all" className="bg-[#252526] text-white">Todos los inmuebles</option>
                  <option value="country_house" className="bg-[#252526] text-white">Casas campestres</option>
                  <option value="luxury_apartment" className="bg-[#252526] text-white">Apartamentos de lujo</option>
                  <option value="penthouse" className="bg-[#252526] text-white">Penthouses</option>
                  <option value="exclusive_villa" className="bg-[#252526] text-white">Villas exclusivas</option>
                </select>
                <ChevronDown size={14} className="text-[#BEAF87] pointer-events-none absolute right-0" />
              </div>
            </div>
          </div>

          {/* Presupuesto */}
          <div className="md:col-span-3 relative flex items-center bg-[#343A40]/60 hover:bg-[#343A40]/80 border border-[#BEAF87]/20 rounded-xl px-3.5 py-2.5 transition-colors focus-within:border-[#BEAF87] focus-within:ring-1 focus-within:ring-[#BEAF87]/40">
            <DollarSign size={18} className="text-[#BEAF87] shrink-0 mr-2.5" />
            <div className="flex flex-col flex-1 min-w-0">
              <label htmlFor="search-price" className="text-[10px] font-semibold text-[#BEAF87] uppercase tracking-widest leading-none mb-1">
                Presupuesto
              </label>
              <div className="relative flex items-center">
                <select
                  id="search-price"
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="bg-transparent text-[#FFFFFF] text-xs sm:text-sm focus:outline-none w-full appearance-none pr-5 cursor-pointer font-normal leading-tight"
                >
                  <option value="all" className="bg-[#252526] text-white">Cualquier presupuesto</option>
                  <option value="up_to_500m" className="bg-[#252526] text-white">Hasta $500M COP</option>
                  <option value="500m_1000m" className="bg-[#252526] text-white">$500M - $1.000M COP</option>
                  <option value="1000m_2500m" className="bg-[#252526] text-white">$1.000M - $2.500M COP</option>
                  <option value="over_2500m" className="bg-[#252526] text-white">Más de $2.500M COP</option>
                </select>
                <ChevronDown size={14} className="text-[#BEAF87] pointer-events-none absolute right-0" />
              </div>
            </div>
          </div>

          {/* Botón Buscar */}
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-[#BEAF87] hover:bg-[#A8935E] text-[#252526] font-semibold text-xs sm:text-sm py-3 px-4 rounded-xl transition-all duration-300 hover:shadow-[0_4px_20px_rgba(190,175,135,0.35)] active:scale-[0.99] cursor-pointer"
            >
              <Search size={16} className="shrink-0 stroke-[2.5]" />
              <span className="truncate">Buscar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
