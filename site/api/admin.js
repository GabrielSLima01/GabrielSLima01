import { BRANCHES } from "./_lib/config.js";
import { senhaConfere } from "./_lib/senha.js";

/**
 * POST /api/admin  { senha, acao, vaga?, id? }
 *   acao "estado"  -> qual branch está no ar
 *   acao "trocar"  -> cria um deploy de produção da branch da vaga
 *   acao "deploy"  -> andamento de um deploy (QUEUED, BUILDING, READY, ERROR…)
 *
 * Variáveis de ambiente (Vercel → Settings → Environment Variables):
 *   ADMIN_SENHA_HASH  hash da senha (gere com: npm run senha -- "sua senha")
 *   VERCEL_TOKEN      token da Vercel (vercel.com/account/tokens)
 *   VERCEL_PROJETO    nome do projeto na Vercel
 *   VERCEL_TEAM_ID    só se o projeto estiver num time
 * A Vercel já fornece VERCEL_GIT_COMMIT_REF, VERCEL_GIT_REPO_ID, VERCEL_GIT_REPO_OWNER e VERCEL_GIT_REPO_SLUG.
 */
export default async function handler(req, res, deps = { fetch: globalThis.fetch, espera: 1500 }) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  if (req.method !== "POST") return responder(res, 405, { erro: "Use POST." });

  const env = process.env;
  if (!env.ADMIN_SENHA_HASH) return responder(res, 500, { erro: "Falta configurar ADMIN_SENHA_HASH na Vercel." });

  const corpo = typeof req.body === "string" ? seguro(() => JSON.parse(req.body)) : req.body;
  const { senha, acao, vaga, id } = corpo ?? {};

  if (!senhaConfere(senha, env.ADMIN_SENHA_HASH)) {
    await new Promise((ok) => setTimeout(ok, deps.espera)); // atrasa tentativas de adivinhar a senha
    return responder(res, 401, { erro: "Senha incorreta." });
  }

  if (acao === "estado") {
    return responder(res, 200, { branch: env.VERCEL_GIT_COMMIT_REF ?? "" });
  }

  const faltando = ["VERCEL_TOKEN", "VERCEL_PROJETO"].filter((k) => !env[k]);
  if (faltando.length) return responder(res, 500, { erro: `Falta configurar ${faltando.join(" e ")} na Vercel.` });

  const time = env.VERCEL_TEAM_ID ? `?teamId=${encodeURIComponent(env.VERCEL_TEAM_ID)}` : "";
  const cabecalhos = { Authorization: `Bearer ${env.VERCEL_TOKEN}`, "Content-Type": "application/json" };

  if (acao === "trocar") {
    const branch = Object.hasOwn(BRANCHES, vaga) ? BRANCHES[vaga] : null;
    if (!branch) return responder(res, 400, { erro: "Vaga desconhecida." });

    const gitSource = env.VERCEL_GIT_REPO_ID
      ? { type: "github", repoId: env.VERCEL_GIT_REPO_ID, ref: branch }
      : { type: "github", org: env.VERCEL_GIT_REPO_OWNER, repo: env.VERCEL_GIT_REPO_SLUG, ref: branch };

    const r = await deps.fetch(`https://api.vercel.com/v13/deployments${time}`, {
      method: "POST",
      headers: cabecalhos,
      body: JSON.stringify({ name: env.VERCEL_PROJETO, project: env.VERCEL_PROJETO, target: "production", gitSource }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return responder(res, 502, { erro: `A Vercel recusou o deploy: ${d?.error?.message ?? r.status}` });
    return responder(res, 200, { id: d.id, branch });
  }

  if (acao === "deploy") {
    if (typeof id !== "string" || !/^dpl_[A-Za-z0-9]+$/.test(id)) return responder(res, 400, { erro: "Deploy inválido." });
    const r = await deps.fetch(`https://api.vercel.com/v13/deployments/${id}${time}`, { headers: cabecalhos });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return responder(res, 502, { erro: `Não consegui consultar o deploy: ${d?.error?.message ?? r.status}` });
    return responder(res, 200, { estado: d.readyState ?? d.status });
  }

  return responder(res, 400, { erro: "Ação desconhecida." });
}

function responder(res, codigo, dados) {
  res.statusCode = codigo;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(dados));
}

function seguro(fn) {
  try {
    return fn();
  } catch {
    return null;
  }
}
