// Testa api/admin.js sem Vercel: a API da Vercel é simulada. Uso: npm test
import assert from "node:assert/strict";
import handler from "../api/admin.js";
import { gerarHash } from "../api/_lib/senha.js";
import { BRANCHES } from "../api/_lib/config.js";
import { VAGAS } from "../src/vagas.ts";

const SENHA = "senha-de-teste";
Object.assign(process.env, {
  ADMIN_SENHA_HASH: gerarHash(SENHA),
  VERCEL_TOKEN: "token-falso",
  VERCEL_PROJETO: "portfolio",
  VERCEL_GIT_COMMIT_REF: "frontend",
  VERCEL_GIT_REPO_ID: "123",
});

const chamadas = [];
const fetchFalso = async (url, opcoes = {}) => {
  chamadas.push({ url, opcoes });
  if (opcoes.method === "POST") return { ok: true, json: async () => ({ id: "dpl_abc123" }) };
  return { ok: true, json: async () => ({ readyState: "READY" }) };
};

async function chamar(corpo, metodo = "POST") {
  const res = {
    statusCode: 0, headers: {}, corpo: "",
    setHeader(k, v) { this.headers[k] = v; },
    end(t) { this.corpo = t; },
  };
  await handler({ method: metodo, body: corpo }, res, { fetch: fetchFalso, espera: 0 });
  return { status: res.statusCode, dados: JSON.parse(res.corpo), headers: res.headers };
}

let r = await chamar({ acao: "estado", senha: "errada" });
assert.equal(r.status, 401, "senha errada deve dar 401");

r = await chamar({ acao: "estado" });
assert.equal(r.status, 401, "sem senha deve dar 401");

r = await chamar({ acao: "estado", senha: SENHA }, "GET");
assert.equal(r.status, 405, "GET não é permitido");

r = await chamar(JSON.stringify({ acao: "estado", senha: SENHA }));
assert.equal(r.status, 200);
assert.equal(r.dados.branch, "frontend");
assert.equal(r.headers["Cache-Control"], "no-store");

r = await chamar({ acao: "trocar", senha: SENHA, vaga: "__proto__" });
assert.equal(r.status, 400, "vaga inválida deve dar 400");

r = await chamar({ acao: "trocar", senha: SENHA, vaga: "backend" });
assert.equal(r.status, 200);
assert.equal(r.dados.id, "dpl_abc123");
const pedido = JSON.parse(chamadas.at(-1).opcoes.body);
assert.equal(pedido.target, "production");
assert.deepEqual(pedido.gitSource, { type: "github", repoId: "123", ref: "backend" });
assert.equal(chamadas.at(-1).opcoes.headers.Authorization, "Bearer token-falso");

r = await chamar({ acao: "deploy", senha: SENHA, id: "../../etc" });
assert.equal(r.status, 400, "id de deploy inválido deve dar 400");

r = await chamar({ acao: "deploy", senha: SENHA, id: "dpl_abc123" });
assert.equal(r.status, 200);
assert.equal(r.dados.estado, "READY");

// A lista do painel e a da API precisam bater
assert.deepEqual(
  Object.fromEntries(Object.values(VAGAS).map((v) => [v.id, v.branch])),
  BRANCHES,
  "api/_lib/config.js e src/vagas.ts estão diferentes",
);

console.log("✓ todos os testes do painel passaram");
