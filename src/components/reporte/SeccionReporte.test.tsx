import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render } from "@testing-library/react";
import { SeccionReporte } from "./SeccionReporte";
import { EVENTOS } from "@/lib/analytics";

/**
 * El disparo por scroll no se puede comprobar en el navegador del entorno
 * (el panel no compone frames, así que IntersectionObserver nunca entrega
 * callbacks). Aquí se sustituye el observer por un doble controlable, para
 * verificar el contrato: que al entrar la sección se empuje UN evento con la
 * sección, su número y la zona, y que no se repita.
 */
type Cb = (entries: { isIntersecting: boolean }[]) => void;

let callbacks: Cb[] = [];
let desconexiones = 0;

class ObserverFalso {
  private cb: Cb;
  constructor(cb: Cb) {
    this.cb = cb;
    callbacks.push(cb);
  }
  observe() {}
  // Honra `disconnect()` como el navegador: deja de entregar callbacks.
  disconnect() {
    desconexiones++;
    callbacks = callbacks.filter((c) => c !== this.cb);
  }
  unobserve() {}
}

beforeEach(() => {
  callbacks = [];
  desconexiones = 0;
  window.dataLayer = [];
  vi.stubGlobal("IntersectionObserver", ObserverFalso);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function eventos() {
  return (window.dataLayer ?? []) as { event?: string; seccion?: string; seccion_numero?: string; zona?: string }[];
}

describe("SeccionReporte", () => {
  it("no registra nada mientras la sección no entra en pantalla", () => {
    render(
      <SeccionReporte id="mapa-riesgo" numero="03" nombre="Mapa de riesgo" zona="norte">
        <p>contenido</p>
      </SeccionReporte>,
    );
    expect(eventos()).toHaveLength(0);
  });

  it("registra la sección con su número y zona al entrar en pantalla", () => {
    render(
      <SeccionReporte id="mapa-riesgo" numero="03" nombre="Mapa de riesgo" zona="norte">
        <p>contenido</p>
      </SeccionReporte>,
    );

    // Simula que el navegador reporta la sección como visible.
    for (const cb of callbacks) cb([{ isIntersecting: true }]);

    const vistas = eventos().filter((e) => e.event === EVENTOS.seccionVista);
    expect(vistas).toHaveLength(1);
    expect(vistas[0]).toMatchObject({
      seccion: "mapa-riesgo",
      seccion_numero: "03",
      zona: "norte",
    });
  });

  it("registra una sola vez aunque la sección vuelva a entrar en pantalla", () => {
    render(
      <SeccionReporte id="proyecciones" numero="05" nombre="Proyecciones" zona="sur">
        <p>contenido</p>
      </SeccionReporte>,
    );

    // Primer disparo: registra y suelta el observer.
    for (const cb of [...callbacks]) cb([{ isIntersecting: true }]);
    // Segundo intento: aunque algo volviera a notificar, no debe re-registrar.
    for (const cb of [...callbacks]) cb([{ isIntersecting: true }]);

    expect(eventos().filter((e) => e.event === EVENTOS.seccionVista)).toHaveLength(1);
    // Tras el primer disparo el observer debe soltarse, para no seguir midiendo.
    expect(desconexiones).toBeGreaterThan(0);
  });

  it("expone el id como ancla de la sección", () => {
    const { container } = render(
      <SeccionReporte id="radar-regional" nombre="Radar regional">
        <p>contenido</p>
      </SeccionReporte>,
    );
    expect(container.querySelector("section")?.id).toBe("radar-regional");
  });
});
