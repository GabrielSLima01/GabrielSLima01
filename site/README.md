# Portfólio 3D

Landing page do meu portfólio com uma cena em **Three.js**, feita com **TypeScript** e **Vite**. O conteúdo muda conforme a vaga: cada versão é uma branch do repositório.

![Prévia](../assets/portfolio-3d.gif)

## Versões por vaga

| Branch | Vaga |
|---|---|
| `frontend` | Desenvolvedor Front-end Júnior |
| `backend` | Desenvolvedor Back-end Júnior |
| `fullstack` | Desenvolvedor Full Stack Júnior |
| `devops` | DevOps / Infraestrutura Júnior |
| `suporte` | Suporte e Infraestrutura de TI |
| `scrum` | Scrum Master Júnior |
| `geral` | Desenvolvedor de Software Júnior |

Os textos de todas as vagas ficam em `src/vagas.ts`. Cada branch muda só uma linha, em `src/vaga-ativa.ts`. No build, o `vite.config.ts` coloca o conteúdo da vaga no HTML, então a página já sai pronta (bom para SEO e para a velocidade).

## Painel `/admin13020508`

O painel escolhe qual branch fica no ar na Vercel. A senha é conferida na função `api/admin.js`, que roda na própria Vercel (não precisa de servidor próprio). A senha nunca fica no código: só o **hash** dela, numa variável de ambiente.

### Configurar na Vercel (uma vez)
1. **Importe o repositório** na Vercel com **Root Directory = `site`**.
2. Em **Settings → Environment Variables**, crie:
   - `ADMIN_SENHA_HASH`: o valor de `ADMIN_SENHA_HASH` do seu `site/.env.local` (ou gere outro com `npm run senha -- "nova senha"`)
   - `VERCEL_TOKEN`: crie em vercel.com/account/tokens
   - `VERCEL_PROJETO`: o nome do projeto na Vercel
   - `VERCEL_TEAM_ID`: só se o projeto estiver num time
3. Em **Settings → Git → Production Branch**, coloque `frontend`.
4. Faça um **Redeploy** para as variáveis valerem.

> Um push na branch de produção (`frontend`) publica essa versão de novo. Depois de um push, escolha a versão no painel outra vez se quiser outra.

## Rodar localmente

```bash
cd site
npm install
npm run dev      # servidor de desenvolvimento (só o site; o painel precisa da Vercel ou de `vercel dev`)
npm run build    # checa os tipos e gera site/dist
npm test         # testa a função do painel com a API da Vercel simulada
```

## Atualizar o código em todas as branches

Faça a mudança na `frontend` e depois rode, na raiz do repositório:

```bash
for b in backend fullstack devops suporte scrum geral; do
  git checkout $b && git merge frontend --no-edit && git push
done
git checkout frontend
```

O único arquivo diferente entre as branches é `src/vaga-ativa.ts`, então o merge não dá conflito.

## Destaques técnicos

- **Cena 3D:** cristal com núcleo em wireframe, satélites em órbitas e campo de estrelas, nas cores da vaga.
- **Animação com molas** (`src/spring.ts`): o movimento segue o mouse com *follow through* e overshoot, sem easing fixo.
- **Clique com antecipação e squash & stretch:** o cristal achata, salta e estica, e as órbitas aceleram.
- **Performance:** Three.js em chunk separado (`import()` dinâmico), pixel ratio limitado a 2 e render pausado fora da tela.
- **Acessibilidade:** `prefers-reduced-motion`, áreas de toque ≥ 44 px, foco visível e fallback sem WebGL.
