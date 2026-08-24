import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ReporteLeadForm } from "./ReporteLeadForm";
import { EVENTOS, capturarAtribucion } from "@/lib/analytics";

/**
 * Contrato del formulario de lead: arma el payload con datos + atribución ABM,
 * hace POST a `/reporte-intake`, y en éxito confirma + dispara la conversión una
 * sola vez. En error de red no rompe: deja reintentar.
 */

function cargarAtribucion() {
  // La atribución se lee de sessionStorage al capturar; la sembramos ahí y
  // forzamos una recaptura para que `getAtribucion()` la devuelva.
  window.sessionStorage.setItem(
    "k2_abm_atribucion",
    JSON.stringify({
      k2_eid: "eid-123",
      k2_cuenta: "acme",
      k2_contacto: "cto-9",
      k2_pieza: "correo-2",
    }),
  );
  capturarAtribucion();
}

beforeEach(() => {
  window.dataLayer = [];
  window.sessionStorage.clear();
  cargarAtribucion();
  window.gtag = vi.fn();
});

afterEach(() => {
  vi.restoreAllMocks();
  delete window.gtag;
});

function completarValido() {
  fireEvent.change(screen.getByLabelText(/nombre/i), { target: { value: "Ada Lovelace" } });
  fireEvent.change(screen.getByLabelText(/correo/i), { target: { value: "ada@empresa.com" } });
  fireEvent.change(screen.getByLabelText(/tel[eé]fono/i), { target: { value: "943674326" } });
}

describe("ReporteLeadForm", () => {
  it("envía el payload con datos + atribución ABM + zona a /reporte-intake", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true } as Response);
    vi.stubGlobal("fetch", fetchMock);

    render(<ReporteLeadForm zona="norte" />);
    completarValido();
    fireEvent.click(screen.getByRole("button", { name: /solicita tu evaluación/i }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    const [url, opts] = fetchMock.mock.calls[0];
    expect(url).toBe("/reporte-intake");
    expect(opts.method).toBe("POST");
    expect(opts.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(opts.body)).toEqual({
      nombre: "Ada Lovelace",
      email: "ada@empresa.com",
      telefono: "943674326",
      cuenta: "acme",
      contacto: "cto-9",
      eid: "eid-123",
      zona: "norte", // zonaDesdeHost() → norte en jsdom (localhost)
      pieza: "correo-2",
    });
  });

  it("en éxito confirma, oculta el form y dispara la conversión una sola vez", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true } as Response);
    vi.stubGlobal("fetch", fetchMock);

    render(<ReporteLeadForm zona="norte" />);
    completarValido();
    fireEvent.click(screen.getByRole("button", { name: /solicita tu evaluación/i }));

    await waitFor(() => expect(screen.getByText(/gracias/i)).toBeInTheDocument());
    // El form desaparece.
    expect(screen.queryByRole("button", { name: /solicita tu evaluación/i })).toBeNull();

    // Evento de primera parte (con atribución mergeada por track()).
    const leads = (window.dataLayer ?? []).filter(
      (e): e is { event: string } => typeof e === "object" && (e as { event?: string }).event === EVENTOS.leadForm,
    );
    expect(leads).toHaveLength(1);
    // Evento GA4 estándar de conversión, una sola vez.
    expect(window.gtag).toHaveBeenCalledWith("event", "generate_lead", { method: "reporte_riesgo_abm" });
    expect((window.gtag as ReturnType<typeof vi.fn>).mock.calls.filter((c) => c[1] === "generate_lead")).toHaveLength(1);
  });

  it("no envía si el correo tiene formato inválido", () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true } as Response);
    vi.stubGlobal("fetch", fetchMock);

    render(<ReporteLeadForm zona="norte" />);
    fireEvent.change(screen.getByLabelText(/correo/i), { target: { value: "no-es-un-correo" } });
    fireEvent.change(screen.getByLabelText(/tel[eé]fono/i), { target: { value: "943674326" } });
    fireEvent.click(screen.getByRole("button", { name: /solicita tu evaluación/i }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByText(/correo válido/i)).toBeInTheDocument();
  });

  it("en error de red muestra el reintento y no rompe la página", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("offline"));
    vi.stubGlobal("fetch", fetchMock);

    render(<ReporteLeadForm zona="norte" />);
    completarValido();
    fireEvent.click(screen.getByRole("button", { name: /solicita tu evaluación/i }));

    await waitFor(() => expect(screen.getByText(/intentá de nuevo/i)).toBeInTheDocument());
    // El form sigue en pantalla para reintentar.
    expect(screen.getByRole("button", { name: /solicita tu evaluación/i })).toBeInTheDocument();
    expect(window.gtag).not.toHaveBeenCalledWith("event", "generate_lead", expect.anything());
  });
});
