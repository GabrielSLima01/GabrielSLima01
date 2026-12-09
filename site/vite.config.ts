import { defineConfig } from "vite";

// base relativa: funciona no GitHub Pages (/GabrielSLima01/), na Vercel ou abrindo o build localmente
export default defineConfig({
  base: "./",
  // o chunk do Three.js é carregado sob demanda, depois do conteúdo
  build: { chunkSizeWarningLimit: 600 },
});
