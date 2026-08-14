import type { ReactNode } from "react";

/**
 * Columna de contenido de los bloques a sangre completa. La comparten el hero
 * y el encabezado de su sección para que ambos arranquen en el MISMO borde
 * izquierdo — si se duplican estos valores a mano, los títulos se desalinean
 * respecto al texto del hero.
 */
// El padding base es 24px, no 20: en un teléfono de 360px, 20px dejaba el texto
// visualmente pegado al borde. De `sm` en adelante los valores no cambian.
export const COLUMNA_HERO = "mx-auto w-full max-w-[1280px] px-6 sm:px-7 md:px-10 lg:px-12";

/**
 * Rompe el ancho limitado de la columna de contenido (max-w-3xl) para que un
 * bloque ocupe todo el ancho de la ventana. Sin `maxWidth` llega de borde a
 * borde (para heros a sangre completa); con `maxWidth` se limita, evitando
 * que piezas como el mapa se vean desproporcionadas en monitores grandes.
 *
 * Requiere `overflow-x-hidden` en el contenedor de pagina: 100vw no descuenta
 * el ancho de la barra de scroll y sin eso aparece scroll horizontal.
 *
 * IMPORTANTE: usarlo en flujo de bloque. El truco `left-1/2 + -translate-x-1/2`
 * solo cuadra si su contenedor esta centrado en el viewport y no le aplica
 * ningun desplazamiento extra; dentro de un flex con `items-center`, el propio
 * centrado del flex se suma y el bloque termina corrido cientos de px hacia la
 * izquierda (paso con la franja de certificaciones).
 */
export function FullBleed({ children, maxWidth }: { children: ReactNode; maxWidth?: number }) {
  return (
    <div className="relative left-1/2 mt-4 -translate-x-1/2" style={{ width: "100vw", maxWidth }}>
      {children}
    </div>
  );
}
