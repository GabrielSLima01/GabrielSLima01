import { defineConfig, type Plugin } from "vite";
import { resolve } from "node:path";
import { VAGAS, type Card } from "./src/vagas";
import { VAGA_ATIVA } from "./src/vaga-ativa";

const escapar = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function cardHtml(c: Card) {
  const link = c.link
    ? `<a class="card__link" href="${escapar(c.link.url)}" target="_blank" rel="noopener">${escapar(c.link.texto)}</a>`
    : "";
  return `
          <article class="card">
            <span class="card__tag">${escapar(c.tag)}</span>
            <h3>${escapar(c.titulo)}</h3>
            <p>${escapar(c.texto)}</p>
            <ul class="card__stack">${c.stack.map((s) => `<li>${escapar(s)}</li>`).join("")}</ul>${link}
          </article>`;
}

/** Preenche o index.html com o conteúdo da vaga ativa na hora do build (HTML estático, bom para SEO). */
function conteudoDaVaga(): Plugin {
  const v = VAGAS[VAGA_ATIVA];
  // cargo e resumo têm só <strong> controlado por nós em src/vagas.ts
  const campos: Record<string, string> = {
    VAGA_ID: v.id,
    VAGA_CORES: `--destaque: ${v.cores[0]}; --destaque-2: ${v.cores[1]}`,
    VAGA_TITULO: escapar(v.tituloPagina),
    VAGA_DESCRICAO: escapar(v.descricao),
    VAGA_CARGO: v.cargo,
    VAGA_RESUMO: v.resumo,
    VAGA_TITULO_PROJETOS: escapar(v.tituloProjetos),
    VAGA_CARDS: v.cards.map(cardHtml).join("") + "\n        ",
    VAGA_TITULO_STACK: escapar(v.tituloStack),
    VAGA_STACK: v.stack.map((s) => `<li>${escapar(s)}</li>`).join(""),
    VAGA_CONTATO: escapar(v.contato),
  };
  return {
    name: "conteudo-da-vaga",
    transformIndexHtml(html, ctx) {
      if (!ctx.filename.endsWith(`${"/"}index.html`) || ctx.filename.includes("admin13020508")) return html;
      return html.replace(/%(VAGA_[A-Z_]+)%/g, (m, chave: string) => campos[chave] ?? m);
    },
  };
}

// base relativa: funciona na Vercel, no GitHub Pages (/GabrielSLima01/) ou abrindo o build localmente
export default defineConfig({
  base: "./",
  plugins: [conteudoDaVaga()],
  build: {
    // o chunk do Three.js é carregado sob demanda, depois do conteúdo
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        admin: resolve(import.meta.dirname, "admin13020508/index.html"),
      },
    },
  },
});
