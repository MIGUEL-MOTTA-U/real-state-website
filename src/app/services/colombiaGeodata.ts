/**
 * Geodatos de Colombia para autocompletado y menús desplegables de ubicación.
 * Mapea los 32 Departamentos de Colombia + Bogotá D.C. con sus municipios
 * y barrios representativos de las principales ciudades.
 */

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
  Amazonas: ["Leticia", "Puerto Nariño"],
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
    "Guarne",
    "La Ceja",
    "El Retiro",
    "Apartadó",
    "Caucasia",
    "Turbo",
    "Puerto Berrío",
    "Jericó",
    "Santa Fe de Antioquia",
  ],
  Arauca: ["Arauca", "Tame", "Saravena", "Arauquita"],
  Atlántico: [
    "Barranquilla",
    "Puerto Colombia",
    "Soledad",
    "Malambo",
    "Sabanalarga",
    "Baranoa",
    "Galapa",
  ],
  Bolívar: [
    "Cartagena",
    "Turbaco",
    "Magangué",
    "Arjona",
    "Carmen de Bolívar",
    "Santa Rosa del Sur",
  ],
  Boyacá: [
    "Tunja",
    "Sogamoso",
    "Duitama",
    "Villa de Leyva",
    "Chiquinquirá",
    "Paipa",
    "Moniquirá",
  ],
  Caldas: [
    "Manizales",
    "Villamaría",
    "La Dorada",
    "Chinchiná",
    "Riosucio",
    "Salamina",
    "Aguadas",
  ],
  Caquetá: ["Florencia", "San Vicente del Caguán", "Puerto Rico"],
  Casanare: ["Yopal", "Aguazul", "Villanueva", "Tauramena", "Paz de Ariporo"],
  Cauca: ["Popayán", "Santander de Quilichao", "Puerto Tejada", "Patía"],
  Cesar: ["Valledupar", "Aguachica", "Agustín Codazzi", "Bosconia", "Curumaní"],
  Chocó: ["Quibdó", "Istmina", "Nuquí", "Acandí", "Bahía Solano"],
  Córdoba: [
    "Montería",
    "Cereté",
    "Lorica",
    "Sahagún",
    "Planeta Rica",
    "Montelíbano",
  ],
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
    "Anapoima",
    "Villeta",
    "La Vega",
    "Guaduas",
    "Tabio",
    "Tenjo",
    "Subachoque",
  ],
  Guainía: ["Inírida"],
  Guaviare: ["San José del Guaviare", "Calamar"],
  Huila: ["Neiva", "Pitalito", "Garzón", "La Plata", "San Agustín"],
  "La Guajira": ["Riohacha", "Maicao", "Uribia", "Fonseca", "San Juan del Cesar"],
  Magdalena: ["Santa Marta", "Ciénaga", "Fundación", "El Banco", "Aracataca"],
  Meta: ["Villavicencio", "Acacías", "Granada", "Puerto López", "Restrepo"],
  Nariño: ["Pasto", "Ipiales", "Tumaco", "Túquerres"],
  "Norte de Santander": [
    "Cúcuta",
    "Ocaña",
    "Pamplona",
    "Los Patios",
    "Villa del Rosario",
    "Chinácota",
  ],
  Putumayo: ["Mocoa", "Puerto Asís", "Orito", "Sibundoy"],
  Quindío: [
    "Armenia",
    "Calarcá",
    "Tebarida",
    "Salento",
    "Quimbaya",
    "Filandia",
    "Montenegro",
  ],
  Risaralda: [
    "Pereira",
    "Dosquebradas",
    "Santa Rosa de Cabal",
    "La Virginia",
    "Belén de Umbría",
  ],
  "San Andrés y Providencia": ["San Andrés", "Providencia"],
  Santander: [
    "Bucaramanga",
    "Floridablanca",
    "Girón",
    "Piedecuesta",
    "Barrancabermeja",
    "San Gil",
    "Barichara",
    "Socorro",
    "Zapatoca",
  ],
  Sucre: ["Sincelejo", "Corozal", "Coveñas", "Tolú", "Sincé"],
  Tolima: [
    "Ibagué",
    "Espinal",
    "Melgar",
    "Honda",
    "Mariquita",
    "Flandes",
    "El Carmen de Apicalá",
  ],
  "Valle del Cauca": [
    "Cali",
    "Jamundí",
    "Yumbo",
    "Palmira",
    "Tuluá",
    "Buga",
    "Cartago",
    "Buenaventura",
    "Dagua",
    "Roldanillo",
  ],
  Vaupés: ["Mitú"],
  Vichada: ["Puerto Carreño", "La Primavera"],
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

function normalizeStr(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Retorna la lista de todos los departamentos de Colombia.
 */
export function getDepartments(): string[] {
  return COLOMBIA_DEPARTMENTS;
}

/**
 * Retorna las ciudades/municipios según el departamento seleccionado.
 * Si no se especifica departamento o no coincide, retorna todas las ciudades conocidas.
 */
export function getCities(department?: string): string[] {
  if (!department || !department.trim()) {
    const allCities = Object.values(CITIES_BY_DEPARTMENT).flat();
    return Array.from(new Set(allCities)).sort((a, b) => a.localeCompare(b, "es"));
  }

  const deptNorm = normalizeStr(department);

  // 1. Priorizar coincidencia exacta
  let matchedKey = Object.keys(CITIES_BY_DEPARTMENT).find(
    (key) => normalizeStr(key) === deptNorm
  );

  // 2. Coincidencia parcial si no hay exacta
  if (!matchedKey) {
    matchedKey = Object.keys(CITIES_BY_DEPARTMENT).find((key) => {
      const keyNorm = normalizeStr(key);
      return keyNorm.includes(deptNorm) || deptNorm.includes(keyNorm);
    });
  }

  if (matchedKey && CITIES_BY_DEPARTMENT[matchedKey]) {
    return CITIES_BY_DEPARTMENT[matchedKey];
  }

  const allCities = Object.values(CITIES_BY_DEPARTMENT).flat();
  return Array.from(new Set(allCities)).sort((a, b) => a.localeCompare(b, "es"));
}

/**
 * Retorna la lista de barrios de una ciudad.
 */
export function getNeighborhoods(city?: string): string[] {
  if (!city || !city.trim()) return [];

  const cityNorm = normalizeStr(city);

  // 1. Priorizar coincidencia exacta
  let matchedKey = Object.keys(NEIGHBORHOODS_BY_CITY).find(
    (key) => normalizeStr(key) === cityNorm
  );

  // 2. Coincidencia parcial si no hay exacta
  if (!matchedKey) {
    matchedKey = Object.keys(NEIGHBORHOODS_BY_CITY).find((key) => {
      const keyNorm = normalizeStr(key);
      return keyNorm.includes(cityNorm) || cityNorm.includes(keyNorm);
    });
  }

  if (matchedKey && NEIGHBORHOODS_BY_CITY[matchedKey]) {
    return NEIGHBORHOODS_BY_CITY[matchedKey];
  }

  return [];
}

/**
 * Filtra un arreglo de sugerencias basado en lo que ha digitado el usuario.
 */
export function filterSuggestions(query: string, options: string[], limit: number = 25): string[] {
  if (!query || !query.trim()) {
    return options.slice(0, limit);
  }

  const q = normalizeStr(query);

  const filtered = options.filter((opt) => {
    const optNorm = normalizeStr(opt);
    return optNorm.includes(q);
  });

  return filtered.slice(0, limit);
}
