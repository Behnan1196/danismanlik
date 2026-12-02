import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Destek Eşleştirme",
    short_name: "Destek",
    description: "Müşteri ve devlet desteği programı eşleştirme",
    start_url: "/",
    display: "standalone",
    background_color: "#F3F5F4",
    theme_color: "#0E6655",
    lang: "tr",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
