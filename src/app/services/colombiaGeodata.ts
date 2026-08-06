/**
 * Geodatos de Colombia para autocompletado y menús desplegables de ubicación.
 * Contiene departamentos, ciudades principales y barrios de las ciudades más importantes.
 */

export interface DepartmentCities {
  department: string;
  cities: string[];
}

export const COLOMBIA_DEPARTMENTS: string[] = [
  "Bogotá D.C.",
  "Amazonas",
  "Antioquia",
  "Arauca",
  "Atlántico",
  "Bolívar",
  "Boyacá",
  "Caldas",
  "Caquetá",
  "Casanare",
  "Cauca",
  "Cesar",
  "Chocó",
  "Córdoba",
  "Cundinamarca",
  "Guainía",
  "Guaviare",
  "Huila",
  "La Guajira",
  "Magdalena",
  "Meta",
  "Nariño",
  "Norte de Santander",
  "Putumayo",
  "Quindío",
  "Risaralda",
  "San Andrés y Providencia",
  "Santander",
  "Sucre",
  "Tolima",
  "Valle del Cauca",
  "Vaupés",
  "Vichada",
];

export const CITIES_BY_DEPARTMENT: Record<string, string[]> = {
  "Bogotá D.C.": ["Bogotá"],
  Antioquia: [
    "Medellín",
    "Envigado",
    "Sabaneta",
    "Itagüí",
    "Rionegro",
    "Bello",
    "La Estrella",
    "Caldas",
    "Marinilla",
    "Apartadó",
    "Caucasia",
    "Turbo",
    "Puerto Berrío",
  ],
  Atlántico: [
    "Barranquilla",
    "Puerto Colombia",
    "Soledad",
    "Malambo",
    "Sabanalarga",
    "Baranoa",
  ],
  Bolívar: [
    "Cartagena",
    "Turbaco",
    "Magangué",
    "Arjona",
    "Carmen de Bolívar",
  ],
  Boyacá: ["Tunja", "Sogamoso", "Duitama", "Villa de Leyva", "Chiquinquirá"],
  Caldas: ["Manizales", "Villamaría", "La Dorada", "Chinchiná", "Riosucio"],
  Cundinamarca: [
    "Chía",
    "Cajicá",
    "Soacha",
    "Zipaquirá",
    "Fusagasugá",
    "Facatativá",
    "Girardot",
    "Mosquera",
    "Funza",
    "Madrid",
    "Cota",
    "Sopó",
    "Tocancipá",
    "La Calera",
  ],
  Huila: ["Neiva", "Pitalito", "Garzón", "La Plata"],
  Magdalena: ["Santa Marta", "Ciénaga", "Fundación", "El Banco"],
  Meta: ["Villavicencio", "Acacías", "Granada", "Puerto López"],
  Nariño: ["Pasto", "Ipiales", "Tumaco"],
  "Norte de Santander": ["Cúcuta", "Ocaña", "Pamplona", "Los Patios", "Villa del Rosario"],
  Quindío: ["Armenia", "Calarcá", "Tebarida", "Salento", "Quimbaya"],
  Risaralda: ["Pereira", "Dosquebradas", "Santa Rosa de Cabal", "La Virginia"],
  Santander: [
    "Bucaramanga",
    "Floridablanca",
    "Girón",
    "Piedecuesta",
    "Barrancabermeja",
    "San Gil",
    "Barichara",
  ],
  Tolima: ["Ibagué", "Espinal", "Melgar", "Honda"],
  "Valle del Cauca": [
    "Cali",
    "Jamundí",
    "Yumbo",
    "Palmira",
    "Tuluá",
    "Buga",
    "Cartago",
    "Buenaventura",
  ],
};

export const NEIGHBORHOODS_BY_CITY: Record<string, string[]> = {
  Bogotá: [
    "Chicó",
    "Rosales",
    "Usaquén",
    "El Retiro",
    "Cedritos",
    "Santa Bárbara",
    "Chapinero Alto",
    "Chapinero Central",
    "El Salitre",
    "Modelia",
    "Colina Campestre",
    "Niza",
    "Suba",
    "Teusaquillo",
    "La Cabrera",
    "Bella Suiza",
    "Batán",
    "Pasadena",
    "Pontevedra",
    "Castellana",
    "Chicó Norte",
    "Multicentro",
    "Santa Ana",
    "Bosque Medina",
    "Los Rosales",
    "Zona G",
    "La Soledad",
    "Quinta Paredes",
    "Normandía",
    "Hayuelos",
    "Fontibón",
    "Kennedy",
    "Bosa",
    "Engativá",
  ],
  Medellín: [
    "El Poblado",
    "La Laurita",
    "La Concha",
    "Patio Bonito",
    "San Lucas",
    "Los Balsos",
    "Alejandría",
    "El Tesoro",
    "La Calera",
    "La Floresta",
    "Laureles",
    "Conquistadores",
    "Belén",
    "Estadio",
    "Carlos E. Restrepo",
    "Robledo",
    "Envigado - Zúñiga",
    "Envigado - Otraparte",
    "Sabaneta - Aves María",
  ],
  Cali: [
    "Ciudad Jardín",
    "Pance",
    "El Peñón",
    "Granada",
    "San Fernando",
    "Santa Rita",
    "Normandía",
    "Centenario",
    "La Flora",
    "Mena",
    "Valle del Lili",
    "Capri",
    "Tequendama",
    "Ingenio",
    "Lido",
    "Santa Mónica",
  ],
  Barranquilla: [
    "El Prado",
    "Alto Prado",
    "Villa Santos",
    "Riomar",
    "Miramar",
    "Villa Carolina",
    "Bellavista",
    "Granadillo",
    "La Concepción",
    "Ciudad Jardín",
    "El Golf",
    "Buenavista",
  ],
  Cartagena: [
    "Bocagrande",
    "Castillogrande",
    "El Laguito",
    "Manga",
    "Pie de la Popa",
    "Centro Histórico",
    "San Diego",
    "Crespo",
    "Zona Norte",
    "Manzanillo del Mar",
    "Mar de Linda",
  ],
  Bucaramanga: [
    "Cabecera del Llano",
    "Sotomayor",
    "El Prado",
    "Terrazas",
    "San Alonso",
    "Antiguo Campestre",
    "Cañaveral (Floridablanca)",
    "El Bosque (Floridablanca)",
    "Ruitoque Golf",
  ],
  Pereira: [
    "Pinares",
    "Álamos",
    "Circunvalar",
    "Cerritos",
    "Maraya",
    "Providencia",
    "Los Alpes",
    "La Julita",
  ],
  Manizales: [
    "El Cable",
    "Palermo",
    "La Camelia",
    "Batallón",
    "Sancancio",
    "Milán",
    "Chipre",
    "Alta Suiza",
  ],
  SantaMarta: [
    "El Rodadero",
    "Pozos Colorados",
    "Bello Horizonte",
    "Marina Santa Marta",
    "Bavaria",
    "Jardín",
    "Taminaca",
    "Taganga",
  ],
  "Chía": [
    "Sindamanoy",
    "Yerbabonita",
    "Fonquetá",
    "Fagua",
    "La Balsa",
    "Centro",
    "Bojacá",
    "Mercedes de Calahorra",
  ],
  Cajicá: [
    "Canelón",
    "Chuntame",
    "Calahorra",
    "Río Grande",
    "Centro",
  ],
};

/**
 * Retorna la lista de todos los departamentos de Colombia.
 */
export function getDepartments(): string[] {
  return COLOMBIA_DEPARTMENTS;
}

/**
 * Retorna las ciudades/municipios según el departamento seleccionado.
 * Si no se especifica departamento o no existe, retorna una lista con las ciudades principales.
 */
export function getCities(department?: string): string[] {
  if (!department) {
    // Retorna ciudades consolidadas sin duplicados
    const allCities = Object.values(CITIES_BY_DEPARTMENT).flat();
    return Array.from(new Set(allCities)).sort((a, b) => a.localeCompare(b, "es"));
  }

  const deptLower = department.trim().toLowerCase();

  // Buscar coincidencia exacta o por inclusión
  const matchedKey = Object.keys(CITIES_BY_DEPARTMENT).find(
    (key) => key.toLowerCase() === deptLower || key.toLowerCase().includes(deptLower)
  );

  if (matchedKey) {
    return CITIES_BY_DEPARTMENT[matchedKey];
  }

  return [];
}

/**
 * Retorna la lista de barrios de una ciudad.
 */
export function getNeighborhoods(city?: string): string[] {
  if (!city) return [];

  const cityNormalized = city.trim().toLowerCase();

  const matchedKey = Object.keys(NEIGHBORHOODS_BY_CITY).find((key) =>
    key.toLowerCase().includes(cityNormalized) || cityNormalized.includes(key.toLowerCase())
  );

  if (matchedKey) {
    return NEIGHBORHOODS_BY_CITY[matchedKey];
  }

  return [];
}

/**
 * Filtra un arreglo de sugerencias basado en lo que ha digitado el usuario.
 */
export function filterSuggestions(query: string, options: string[], limit: number = 15): string[] {
  if (!query || !query.trim()) {
    return options.slice(0, limit);
  }

  const q = query.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const filtered = options.filter((opt) => {
    const optNorm = opt.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return optNorm.includes(q);
  });

  return filtered.slice(0, limit);
}
