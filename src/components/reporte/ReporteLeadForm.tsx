import { useId, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { EVENTOS, getAtribucion, track } from "@/lib/analytics";
import { zonaDesdeHost } from "@/lib/zona";

// Ruta relativa del MISMO origen: nginx la proxea a Hermes del lado servidor.
// NO se hardcodea dominio ni API key aquí — eso vive en la config de nginx.
const INTAKE_URL = "/reporte-intake";

// Validación de formato de correo, deliberadamente laxa (un `@` con dominio y
// TLD). El objetivo es atajar errores obvios de tipeo, no rechazar direcciones
// válidas raras: la verificación fuerte la hace el servidor.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Estado = "idle" | "enviando" | "ok" | "error";

/**
 * CTA + formulario corto al final del reporte para capturar un lead de alta
 * intención. Mobile-first (el grueso del tráfico es móvil) y accesible: labels
 * asociados, foco visible y estados anunciados por aria-live.
 *
 * Al enviar arma el payload con los datos del visitante MÁS la atribución ABM
 * (`getAtribucion()`, sin re-parsear la URL) y la zona (`zonaDesdeHost()`), y lo
 * hace POST a `/reporte-intake` (mismo origen). En éxito confirma y oculta el
 * form; en fallo de red invita a reintentar sin romper la página.
 */
export function ReporteLeadForm({ zona }: { zona?: string }) {
  const uid = useId();
  const nombreId = `${uid}-nombre`;
  const emailId = `${uid}-email`;
  const telId = `${uid}-tel`;
  const emailErrId = `${uid}-email-err`;

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [estado, setEstado] = useState<Estado>("idle");
  const [emailInvalido, setEmailInvalido] = useState(false);

  const enviando = estado === "enviando";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return; // evita doble submit

    // Correo obligatorio con formato válido; el `required`/`type` del input ya
    // cubre el resto, pero validamos también en JS para el mensaje accesible.
    if (!EMAIL_RE.test(email.trim())) {
      setEmailInvalido(true);
      return;
    }
    setEmailInvalido(false);

    const atrib = getAtribucion();
    const cuenta = atrib.k2_cuenta ?? "";
    const zonaHost = zonaDesdeHost();

    const payload = {
      nombre: nombre.trim(),
      email: email.trim(),
      telefono: telefono.trim(),
      cuenta,
      contacto: atrib.k2_contacto ?? "",
      eid: atrib.k2_eid ?? "",
      zona: zonaHost,
      pieza: atrib.k2_pieza ?? "",
    };

    setEstado("enviando");
    try {
      const res = await fetch(INTAKE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`intake respondió ${res.status}`);

      // Conversión: una sola vez, tras confirmar el guardado del lead.
      track(EVENTOS.leadForm, { cuenta, zona: zonaHost });
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag("event", "generate_lead", { method: "reporte_riesgo_abm" });
      }
      if (typeof window !== "undefined" && typeof window.fbq === "function") {
        window.fbq("track", "Lead", { content_name: "reporte_riesgo_abm" });
      }
      setEstado("ok");
    } catch {
      // Fallo de red o del servidor: se puede reintentar sin perder lo tipeado.
      setEstado("error");
    }
  }

  if (estado === "ok") {
    return (
      <section id="evaluacion-k2" className="k2-fade-up scroll-mt-8">
        <div className="rounded-lg border border-accent/40 bg-card p-6 text-center sm:p-8" role="status" aria-live="polite">
          <h3 className="text-xl font-semibold text-white sm:text-2xl">¡Gracias!</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/80">
            Un especialista de K2 se va a contactar contigo.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="evaluacion-k2" className="k2-fade-up scroll-mt-8">
      <div className="rounded-lg border border-border/60 bg-card p-6 sm:p-8">
        <span className="eyebrow">Evaluación de riesgo</span>
        <h3 className="mt-3 text-xl font-semibold leading-[1.2] text-white sm:text-2xl">
          ¿Querés una evaluación de riesgo de tu operación?
        </h3>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80">
          Dejanos tus datos y un especialista de K2 se contacta con vos para coordinar una
          evaluación sin costo, adaptada a tu operación.
        </p>

        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor={nombreId} className="block text-xs font-semibold uppercase tracking-wider text-accent/80">
              Nombre
            </label>
            <input
              id={nombreId}
              name="nombre"
              type="text"
              autoComplete="name"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              disabled={enviando}
              className="mt-1.5 w-full rounded-md border border-border bg-background-elev px-3.5 py-2.5 text-sm text-white placeholder:text-muted-foreground focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60"
            />
          </div>

          <div>
            <label htmlFor={emailId} className="block text-xs font-semibold uppercase tracking-wider text-accent/80">
              Correo <span aria-hidden className="text-accent">*</span>
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailInvalido) setEmailInvalido(false);
              }}
              aria-invalid={emailInvalido || undefined}
              aria-describedby={emailInvalido ? emailErrId : undefined}
              disabled={enviando}
              className="mt-1.5 w-full rounded-md border border-border bg-background-elev px-3.5 py-2.5 text-sm text-white placeholder:text-muted-foreground focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent aria-[invalid]:border-destructive disabled:opacity-60"
            />
            {emailInvalido && (
              <p id={emailErrId} className="mt-1.5 text-xs text-destructive">
                Ingresá un correo válido, por ejemplo nombre@empresa.com
              </p>
            )}
          </div>

          <div>
            <label htmlFor={telId} className="block text-xs font-semibold uppercase tracking-wider text-accent/80">
              Teléfono <span aria-hidden className="text-accent">*</span>
            </label>
            <input
              id={telId}
              name="telefono"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              disabled={enviando}
              className="mt-1.5 w-full rounded-md border border-border bg-background-elev px-3.5 py-2.5 text-sm text-white placeholder:text-muted-foreground focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60"
            />
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={enviando}
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-accent px-7 py-3.5 text-sm font-extrabold uppercase tracking-wide text-background transition-transform hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-base"
            >
              {enviando ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                  Enviando…
                </>
              ) : (
                <>
                  Solicita tu evaluación
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
                </>
              )}
            </button>
          </div>

          {/* aria-live siempre presente para anunciar el error de red sin robar foco. */}
          <p aria-live="polite" className={estado === "error" ? "text-sm text-destructive" : "sr-only"}>
            {estado === "error"
              ? "No pudimos enviar tus datos. Revisá tu conexión e intentá de nuevo."
              : ""}
          </p>
        </form>
      </div>
    </section>
  );
}
