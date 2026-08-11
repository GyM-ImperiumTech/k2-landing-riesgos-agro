import { describe, it, expect } from "vitest";
import { getZonaByUbicacion } from "./prospectosMineria";

describe("getZonaByUbicacion", () => {
  it("clasifica por departamento exacto, sin distinguir tildes ni mayúsculas", () => {
    expect(getZonaByUbicacion("Cajamarca")).toBe("norte");
    expect(getZonaByUbicacion("piura")).toBe("norte");
    expect(getZonaByUbicacion("ANCASH")).toBe("centro");
    expect(getZonaByUbicacion("áncash")).toBe("centro");
    expect(getZonaByUbicacion("Arequipa")).toBe("sur");
  });

  it("mantiene la convención existente: Áncash queda en centro", () => {
    expect(getZonaByUbicacion("Áncash")).toBe("centro");
  });

  it("hace match por substring cuando se ingresa una provincia dentro del departamento", () => {
    expect(getZonaByUbicacion("Cajamarca - Hualgayoc")).toBe("norte");
    expect(getZonaByUbicacion("provincia de Tacna")).toBe("sur");
  });

  it("nunca rompe: ante texto vacío o sin coincidencia, devuelve centro", () => {
    expect(getZonaByUbicacion("")).toBe("centro");
    expect(getZonaByUbicacion("   ")).toBe("centro");
    expect(getZonaByUbicacion("Ciudad inexistente XYZ")).toBe("centro");
  });
});
