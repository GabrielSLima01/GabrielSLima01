const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.querySelector<HTMLCanvasElement>("#cena")!;

// O Three.js (~130 kB gzip) é carregado depois do texto, em um chunk separado,
// para o conteúdo aparecer na hora mesmo em conexões lentas.
import("./scene")
  .then(({ iniciarCena }) => iniciarCena(canvas, reduzirMovimento))
  .catch((erro) => {
    // Sem WebGL (navegador antigo ou desativado): o hero continua com o gradiente em CSS
    console.warn("WebGL indisponível, usando fundo estático.", erro);
    canvas.remove();
    document.documentElement.classList.add("sem-webgl");
  });

// Revela cards e títulos ao entrarem na tela, um após o outro (staging)
const alvos = document.querySelectorAll<HTMLElement>(".secao h2, .card, .stack, .contato p, .contato .botao");
if (reduzirMovimento) {
  alvos.forEach((el) => el.classList.add("visivel"));
} else {
  const obs = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        const irmaos = el.parentElement ? Array.from(el.parentElement.children) : [];
        el.style.transitionDelay = `${Math.min(irmaos.indexOf(el), 4) * 70}ms`;
        el.classList.add("visivel");
        obs.unobserve(el);
      });
    },
    { threshold: 0.15 },
  );
  alvos.forEach((el) => {
    el.classList.add("revelar");
    obs.observe(el);
  });
}
