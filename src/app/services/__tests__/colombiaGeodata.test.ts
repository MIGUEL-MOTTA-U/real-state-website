import { describe, expect, it } from "vitest";
import {
  filterSuggestions,
  getCities,
  getDepartments,
  getNeighborhoods,
} from "../colombiaGeodata";

describe("colombiaGeodata", () => {
  it("obtiene departamentos de Colombia", () => {
    const depts = getDepartments();
    expect(depts).toContain("Bogotá D.C.");
    expect(depts).toContain("Antioquia");
    expect(depts).toContain("Cundinamarca");
    expect(depts.length).toBeGreaterThanOrEqual(32);
  });

  it("obtiene ciudades según el departamento", () => {
    const medellinList = getCities("Antioquia");
    expect(medellinList).toContain("Medellín");
    expect(medellinList).toContain("Envigado");

    const cundiList = getCities("Cundinamarca");
    expect(cundiList).toContain("Chía");
    expect(cundiList).toContain("Cajicá");
  });

  it("obtiene barrios según la ciudad", () => {
    const bogotaBarrios = getNeighborhoods("Bogotá");
    expect(bogotaBarrios).toContain("Chicó");
    expect(bogotaBarrios).toContain("Rosales");
    expect(bogotaBarrios).toContain("Usaquén");

    const medellinBarrios = getNeighborhoods("Medellín");
    expect(medellinBarrios).toContain("El Poblado");
    expect(medellinBarrios).toContain("Laureles");
  });

  it("filtra sugerencias ignorando tildes y mayúsculas", () => {
    const options = ["Bogotá", "Bucaramanga", "Barranquilla", "Medellín", "Envigado"];
    
    // Con tilde o sin tilde debe coincidir "bog" -> "Bogotá"
    const resultBog = filterSuggestions("bog", options);
    expect(resultBog).toEqual(["Bogotá"]);

    const resultMed = filterSuggestions("medellin", options);
    expect(resultMed).toEqual(["Medellín"]);
  });
});
