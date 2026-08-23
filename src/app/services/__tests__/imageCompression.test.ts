import { describe, expect, it } from "vitest";
import { compressImageIfNeeded } from "../imageCompression";

describe("compressImageIfNeeded", () => {
  it("retorna el archivo original si no es una imagen", async () => {
    const file = new File(["pdf data"], "documento.pdf", { type: "application/pdf" });
    const result = await compressImageIfNeeded(file);
    expect(result).toBe(file);
  });

  it("retorna el archivo original si el tamaño es menor o igual a 1MB", async () => {
    const file = new File(["tiny image"], "foto.jpg", { type: "image/jpeg" });
    const result = await compressImageIfNeeded(file);
    expect(result).toBe(file);
  });
});
