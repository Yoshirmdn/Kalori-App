import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Kalori - hitung kalori dari foto",
    short_name: "Kalori",
    description: "Catat kalori, protein, dan lemak dari satu foto makanan.",
    lang: "id",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f2f3f8",
    theme_color: "#f2f3f8",
    categories: ["health", "fitness", "food"],
    icons: [
      {
        src: "/pwa-icon?size=192",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-icon?size=512",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-icon?size=512",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Scan makanan", short_name: "Scan", url: "/scan" },
      { name: "Progres", short_name: "Progres", url: "/progress" },
    ],
  };
}
