import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { VitePWA } from "vite-plugin-pwa";
import pkg from "./package.json" with { type: "json" };
import { cspPlugin } from "./vite/csp.ts";
import { pagesPlugin } from "./vite/pages.ts";
import { pwaOptions } from "./vite/pwa.ts";

export default defineConfig({
  plugins: [react(), VitePWA(pwaOptions), cspPlugin(), pagesPlugin()],
  define: { "import.meta.env.VITE_APP_VERSION": JSON.stringify(pkg.version) },
  build: {
    rolldownOptions: {
      output: {
        // Je Bundesland eine eigene Datei, damit keine zu groß wird
        codeSplitting: {
          groups: [
            {
              debugName: "fragen",
              name: (id) => {
                const land = /questions\/(\w+)\.json/.exec(id)?.[1];
                return land ? `fragen-${land}` : null;
              },
            },
          ],
        },
      },
    },
  },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
  },
});
