# Portfólio 3D

Landing page do meu portfólio com uma cena em **Three.js**, feita com **TypeScript** e **Vite**.

![Prévia](../assets/portfolio-3d.gif)

## Destaques técnicos

- **Cena 3D:** cristal (icosaedro) com núcleo em wireframe, satélites em órbitas inclinadas e campo de estrelas.
- **Animação com molas** (`src/spring.ts`): o movimento segue o mouse com *follow through* e overshoot natural, em vez de easing fixo.
- **Clique com antecipação e squash & stretch:** o cristal achata, depois salta e estica, e as órbitas aceleram e desaceleram.
- **Performance:** Three.js em chunk separado com `import()` dinâmico (o texto aparece antes), pixel ratio limitado a 2 e render pausado quando o hero sai da tela ou a aba fica oculta.
- **Acessibilidade:** `prefers-reduced-motion` (cena estática e sem transições), áreas de toque ≥ 44 px, foco visível, link "pular para o conteúdo" e fallback sem WebGL.
- **Responsivo:** no celular o cristal vai para a metade de cima e a dica muda para "Toque no cristal".

## Rodar localmente

```bash
cd site
npm install
npm run dev      # servidor de desenvolvimento
npm run build    # checa os tipos e gera site/dist
```

## Deploy

O workflow `.github/workflows/pages.yml` publica o build no GitHub Pages a cada push em `main` ou `frontend` que altere a pasta `site/`.
