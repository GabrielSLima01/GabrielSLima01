import { VAGAS, type Vaga } from "./vagas";

/**
 * Painel: a senha fica só na memória desta aba (nunca em localStorage/cookie) e é
 * conferida no servidor da Vercel (api/admin.js) a cada ação.
 */
let senha = "";

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const form = $<HTMLFormElement>("#login");
const inputSenha = $<HTMLInputElement>("#senha");
const erroLogin = $("#erro-login");
const secao = $("#vagas");
const lista = $("#lista");
const ativa = $("#ativa");
const status = $("#status");
const sair = $<HTMLButtonElement>("#sair");

type Resposta = { ok: boolean; erro?: string; [k: string]: unknown };

async function api(acao: string, extra: Record<string, string> = {}): Promise<Resposta> {
  try {
    const r = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ acao, senha, ...extra }),
    });
    const dados = (await r.json().catch(() => ({}))) as Resposta;
    return r.ok ? { ...dados, ok: true } : { ok: false, erro: dados.erro ?? `Erro ${r.status}` };
  } catch {
    return { ok: false, erro: "Sem conexão com o servidor." };
  }
}

function mostrarStatus(texto: string, tipo: "" | "ok" | "erro" = "") {
  status.textContent = texto;
  status.className = "status" + (tipo ? ` status--${tipo}` : "");
}

function desenharLista(branchAtiva: string) {
  const v = Object.values(VAGAS).find((x) => x.branch === branchAtiva);
  ativa.textContent = v ? `${v.label} (branch ${v.branch})` : branchAtiva || "desconhecida";
  lista.replaceChildren(...Object.values(VAGAS).map((vaga) => cartao(vaga, vaga.branch === branchAtiva)));
}

function cartao(vaga: Vaga, estaAtiva: boolean) {
  const el = document.createElement("article");
  el.className = "vaga" + (estaAtiva ? " vaga--ativa" : "");
  const cores = document.createElement("div");
  cores.className = "vaga__cores";
  vaga.cores.forEach((c) => {
    const s = document.createElement("span");
    s.style.background = c;
    cores.append(s);
  });
  const h = document.createElement("h2");
  h.textContent = vaga.label;
  const p = document.createElement("p");
  p.textContent = vaga.cargo.replace(/<[^>]+>/g, "");
  const code = document.createElement("code");
  code.textContent = `branch: ${vaga.branch}`;
  el.append(cores, h, p, code);

  if (estaAtiva) {
    const selo = document.createElement("span");
    selo.className = "vaga__selo";
    selo.textContent = "✓ No ar";
    el.append(selo);
  } else {
    const b = document.createElement("button");
    b.className = "botao";
    b.textContent = "Publicar esta";
    b.addEventListener("click", () => publicar(vaga));
    el.append(b);
  }
  return el;
}

async function publicar(vaga: Vaga) {
  if (!confirm(`Publicar a versão "${vaga.label}" (branch ${vaga.branch}) no site?`)) return;
  lista.querySelectorAll("button").forEach((b) => (b.disabled = true));
  mostrarStatus(`Pedindo à Vercel o deploy da branch ${vaga.branch}…`);

  const r = await api("trocar", { vaga: vaga.id });
  if (!r.ok) {
    mostrarStatus(r.erro ?? "Falhou.", "erro");
    lista.querySelectorAll("button").forEach((b) => (b.disabled = false));
    return;
  }
  acompanhar(String(r.id), vaga);
}

// Consulta o deploy a cada 4 s, por até 6 min
async function acompanhar(id: string, vaga: Vaga) {
  const inicio = Date.now();
  while (Date.now() - inicio < 6 * 60_000) {
    const r = await api("deploy", { id });
    if (!r.ok) return mostrarStatus(r.erro ?? "Falhou ao consultar o deploy.", "erro");
    if (r.estado === "READY") {
      desenharLista(vaga.branch);
      return mostrarStatus(`Pronto! O site agora mostra a versão "${vaga.label}". Recarregue a página do portfólio.`, "ok");
    }
    if (r.estado === "ERROR" || r.estado === "CANCELED") {
      lista.querySelectorAll("button").forEach((b) => (b.disabled = false));
      return mostrarStatus(`O deploy falhou (${r.estado}). Veja os logs na Vercel.`, "erro");
    }
    mostrarStatus(`Publicando "${vaga.label}"… (${r.estado ?? "na fila"}, ${Math.round((Date.now() - inicio) / 1000)} s)`);
    await new Promise((ok) => setTimeout(ok, 4000));
  }
  mostrarStatus("Está demorando mais que o normal. Confira o andamento na Vercel.", "erro");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  senha = inputSenha.value;
  erroLogin.textContent = "";
  const botao = form.querySelector("button")!;
  botao.disabled = true;
  const r = await api("estado");
  botao.disabled = false;
  if (!r.ok) {
    senha = "";
    erroLogin.textContent = r.erro ?? "Senha incorreta.";
    inputSenha.select();
    return;
  }
  inputSenha.value = "";
  form.hidden = true;
  secao.hidden = false;
  sair.hidden = false;
  desenharLista(String(r.branch ?? ""));
});

sair.addEventListener("click", () => {
  senha = "";
  location.reload();
});
