import { describe, expect, it } from "vitest";
import {
  COLOMBIA_DEPARTMENTS,
  filterSuggestions,
  getCities,
  getDepartments,
  getNeighborhoods,
} from "../colombiaGeodata";

describe("colombiaGeodata", () => {
  it("obtiene todos los departamentos de Colombia", () => {
    const depts = getDepartments();
    expect(depts).toContain("Bogotá D.C.");
    expect(depts).toContain("Antioquia");
    expect(depts).toContain("Cundinamarca");
    expect(depts).toContain("Valle del Cauca");
    expect(depts).toContain("Santander");
    expect(depts).toContain("San Andrés y Providencia");
    expect(depts.length).toBe(COLOMBIA_DEPARTMENTS.length);
  });

  it("obtiene ciudades según el departamento (insensible a tildes/mayúsculas)", () => {
    const medellinList = getCities("antioquia");
    expect(medellinList).toContain("Medellín");
    expect(medellinList).toContain("Envigado");

    const cundiList = getCities("Cundinamarca");
    expect(cundiList).toContain("Chía");
    expect(cundiList).toContain("Cajicá");

    const santanderList = getCities("SANTANDER");
    expect(santanderList).toContain("Bucaramanga");
    expect(santanderList).toContain("San Gil");

    const atlanticoList = getCities("Atlántico");
    expect(atlanticoList).toContain("Barranquilla");

    const valleList = getCities("Valle del Cauca");
    expect(valleList).toContain("Cali");
  });

  it("obtiene barrios según la ciudad", () => {
    const bogotaBarrios = getNeighborhoods("Bogotá");
    expect(bogotaBarrios).toContain("Chicó");
    expect(bogotaBarrios).toContain("Rosales");
    expect(bogotaBarrios).toContain("Usaquén");

    const medellinBarrios = getNeighborhoods("medellin");
    expect(medellinBarrios).toContain("El Poblado");
    expect(medellinBarrios).toContain("Laureles");
  });

  it("filtra sugerencias ignorando tildes y mayúsculas", () => {
    const options = ["Bogotá", "Bucaramanga", "Barranquilla", "Medellín", "Envigado"];
    
    const resultBog = filterSuggestions("bog", options);
    expect(resultBog).toEqual(["Bogotá"]);

    const resultMed = filterSuggestions("medellin", options);
    expect(resultMed).toEqual(["Medellín"]);
  });
});
