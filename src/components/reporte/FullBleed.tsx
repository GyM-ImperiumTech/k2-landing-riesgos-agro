import type { ReactNode } from "react";

/**
 * Rompe el ancho limitado de la columna de contenido (max-w-3xl) para que un
 * bloque ocupe todo el ancho de la ventana. Sin `maxWidth` llega de borde a
 * borde (para heros a sangre completa); con `maxWidth` se limita, evitando
 * que piezas como el mapa se vean desproporcionadas en monitores grandes.
 *
 * Requiere `overflow-x-hidden` en el contenedor de pagina: 100vw no descuenta
 * el ancho de la barra de scroll y sin eso aparece scroll horizontal.
 */
export function FullBleed({ children, maxWidth }: { children: ReactNode; maxWidth?: number }) {
  return (
    <div className="relative left-1/2 mt-4 -translate-x-1/2" style={{ width: "100vw", maxWidth }}>
      {children}
    </div>
  );
}
