import type { ZonaMinera } from "@/types/k2";

export const ZONA_LABEL: Record<ZonaMinera, string> = {
  norte: "Zona Norte",
  centro: "Zona Centro",
  sur: "Zona Sur",
};

// Regiones que se consideran parte de cada zona, usadas para armar
// el mapa de riesgo nacional y para filtrar noticias por zona.
// Cobertura ampliada a todos los departamentos relevantes del Perú.
// Áncash se mantiene en CENTRO (convención ya usada en prospectosMineria/reportes enviados).
export const ZONA_REGIONES: Record<ZonaMinera, string[]> = {
  norte: ["Tumbes", "Piura", "Lambayeque", "Cajamarca", "La Libertad", "Amazonas"],
  centro: ["Lima", "Callao", "Áncash", "Junín", "Pasco", "Huánuco", "Huancavelica", "Ica", "Loreto", "Ucayali", "San Martín"],
  sur: ["Arequipa", "Cusco", "Puno", "Moquegua", "Tacna", "Ayacucho", "Apurímac", "Madre de Dios"],
};

const DIACRITICOS_REGEX = new RegExp("[\\u0300-\\u036f]", "g");

function normalizarUbicacion(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(DIACRITICOS_REGEX, "")
    .toLowerCase()
    .trim();
}

// Clasifica una provincia o departamento en su zona minera. No debe romper
// nunca el formulario: si no encuentra coincidencia, devuelve "centro" por defecto.
export function getZonaByUbicacion(input: string): ZonaMinera {
  const normalizado = normalizarUbicacion(input);
  if (!normalizado) return "centro";

  for (const [zona, regiones] of Object.entries(ZONA_REGIONES) as [ZonaMinera, string[]][]) {
    if (regiones.some((region) => normalizarUbicacion(region) === normalizado)) {
      return zona;
    }
  }

  for (const [zona, regiones] of Object.entries(ZONA_REGIONES) as [ZonaMinera, string[]][]) {
    if (regiones.some((region) => {
      const regionNormalizada = normalizarUbicacion(region);
      return normalizado.includes(regionNormalizada) || regionNormalizada.includes(normalizado);
    })) {
      return zona;
    }
  }

  return "centro";
}
