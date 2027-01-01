import type { VitePWAOptions } from "vite-plugin-pwa";

/** Manifest und Service Worker. Alle Dateien liegen offline bereit. */
export const pwaOptions: Partial<VitePWAOptions> = {
  registerType: "autoUpdate",
  // Registrierung als eigene Datei, keine Inline-Skripte (CSP)
  injectRegister: "script",
  includeAssets: ["favicon.ico", "icon.svg", "apple-touch-icon-180x180.png"],
  manifest: {
    id: "/",
    name: "FischereiPrüfung",
    short_name: "FischereiPrüfung",
    description:
      "Lernkarten und Prüfungssimulation für die Fischerprüfung in Bayern, Hessen, Nordrhein-Westfalen, Sachsen-Anhalt und Schleswig-Holstein",
    lang: "de",
    start_url: "/#/lernen",
    scope: "/",
    display: "standalone",
    theme_color: "#e4edef",
    background_color: "#e4edef",
    icons: [
      { src: "pwa-64x64.png", sizes: "64x64", type: "image/png" },
      { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
      {
        src: "maskable-icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  },
  workbox: {
    globPatterns: ["**/*.{js,css,html,ico,png,svg,webp,woff2}"],
    // Das Vorschaubild brauchen nur Dienste, die einen geteilten Link anzeigen
    globIgnores: ["vorschaubild.png"],
    // Die App liegt nur unter „/“. Alles andere, etwa sitemap.xml, kommt aus
    // dem Netz statt als App.
    navigateFallbackAllowlist: [/^\/(\?.*)?$/],
    cleanupOutdatedCaches: true,
    skipWaiting: true,
    clientsClaim: true,
  },
};
