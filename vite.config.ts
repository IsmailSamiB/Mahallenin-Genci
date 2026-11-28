import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const ISOLATION = {
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Embedder-Policy": "credentialless",
};

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  // Ses modelinin birden fazla çekirdekte çalışması için (SharedArrayBuffer). "credentialless" harita
  // karolarını ve model indirmesini engellemez.
  server: { host: true, headers: ISOLATION },
  preview: { headers: ISOLATION },
});
