import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { track, capturarAtribucion, EVENTOS } from "./analytics";

/**
 * Contrato de atribución ABM: los `k2_*` del link de entrada (persistidos en
 * sessionStorage) se mergean automáticamente en CADA evento, sin que la llamada
 * a `track()` tenga que pasarlos.
 */
type Evento = Record<string, unknown> & { event?: string };

function eventos() {
  return (window.dataLayer ?? []) as Evento[];
}

beforeEach(() => {
  window.dataLayer = [];
  window.sessionStorage.clear();
});

afterEach(() => {
  window.sessionStorage.clear();
});

describe("track() + atribución ABM", () => {
  it("mergea los k2_* persistidos en cada evento", () => {
    window.sessionStorage.setItem(
      "k2_abm_atribucion",
      JSON.stringify({ k2_eid: "E123", k2_envio: "S9", k2_cuenta: "acme" }),
    );
    capturarAtribucion();

    track("evento_x", { foo: "bar" });

    const ev = eventos().at(-1)!;
    expect(ev).toMatchObject({
      event: "evento_x",
      foo: "bar",
      k2_eid: "E123",
      k2_envio: "S9",
      k2_cuenta: "acme",
    });
  });

  it("adjunta la atribución también a los eventos del contrato (EVENTOS)", () => {
    window.sessionStorage.setItem("k2_abm_atribucion", JSON.stringify({ k2_pieza: "banner-a" }));
    capturarAtribucion();

    track(EVENTOS.ctaK2, { zona: "norte" });

    const ev = eventos().at(-1)!;
    expect(ev).toMatchObject({ event: EVENTOS.ctaK2, zona: "norte", k2_pieza: "banner-a" });
  });

  it("los params explícitos del evento ganan sobre la atribución en colisión", () => {
    window.sessionStorage.setItem("k2_abm_atribucion", JSON.stringify({ k2_eid: "del-link" }));
    capturarAtribucion();

    track("evento_y", { k2_eid: "explicito" });

    expect(eventos().at(-1)!.k2_eid).toBe("explicito");
  });

  it("sin atribución no agrega claves k2_* al evento", () => {
    window.sessionStorage.clear();
    capturarAtribucion();

    track("evento_z", { a: 1 });

    const ev = eventos().at(-1)!;
    expect(ev).toMatchObject({ event: "evento_z", a: 1 });
    expect(Object.keys(ev).some((k) => k.startsWith("k2_"))).toBe(false);
  });
});

/**
 * Contrato del beacon de primera parte (Capa B): solo se dispara cuando la
 * visita es ABM real (hay `k2_eid`), a `/abm-beacon` con el nombre del evento y
 * los params (atribución + propios) en la querystring.
 */
describe("track() + beacon de primera parte (/abm-beacon)", () => {
  let sendBeacon: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    sendBeacon = vi.fn(() => true);
    Object.defineProperty(navigator, "sendBeacon", {
      value: sendBeacon,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("con k2_eid presente dispara el beacon a /abm-beacon con ev y params", () => {
    window.sessionStorage.setItem(
      "k2_abm_atribucion",
      JSON.stringify({ k2_eid: "E123", k2_cuenta: "acme" }),
    );
    capturarAtribucion();

    track(EVENTOS.seccionVista, { zona: "sur", seccion_numero: 3 });

    expect(sendBeacon).toHaveBeenCalledTimes(1);
    const url = String(sendBeacon.mock.calls[0][0]);
    const [path, query] = url.split("?");
    expect(path).toBe("/abm-beacon");
    const qs = new URLSearchParams(query);
    expect(qs.get("ev")).toBe(EVENTOS.seccionVista);
    expect(qs.get("k2_eid")).toBe("E123");
    expect(qs.get("k2_cuenta")).toBe("acme");
    expect(qs.get("zona")).toBe("sur");
    expect(qs.get("seccion_numero")).toBe("3");
  });

  it("sin k2_eid NO dispara el beacon", () => {
    window.sessionStorage.clear();
    capturarAtribucion();

    track(EVENTOS.seccionVista, { zona: "norte" });

    expect(sendBeacon).not.toHaveBeenCalled();
  });
});
