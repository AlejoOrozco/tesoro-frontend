import type { DescribedImage } from "@/assets/described-image";

import headphones from "./categories/audifonos.jpg";
import powerBanks from "./categories/baterias-portatiles.jpg";
import cables from "./categories/cables-de-conexion.jpg";
import phones from "./categories/celulares-y-accesorios.jpg";
import watches from "./categories/relojes-inteligentes.jpg";

/** One dark scene per category. The name is already painted in the picture. */
export const categoryImages = {
  phones: {
    src: phones,
    alt: "Celulares y accesorios: celular dorado con triple cámara sobre fondo oscuro",
  },
  audio: {
    src: headphones,
    alt: "Audio: audífonos negros de diadema sobre fondo oscuro",
  },
  power: {
    src: powerBanks,
    alt: "Baterías portátiles: power bank negro con carga magnética de 15W sobre fondo oscuro",
  },
  cases: {
    src: cables,
    alt: "Cables de conexión: cables Lightning, micro-USB y USB-C sobre fondo oscuro",
  },
  wearables: {
    src: watches,
    alt: "Relojes inteligentes: dos smartwatches, uno rosa y uno blanco, sobre fondo oscuro",
  },
} as const satisfies Record<"phones" | "audio" | "power" | "cases" | "wearables", DescribedImage>;
