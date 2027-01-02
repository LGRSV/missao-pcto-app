// Telas de entrar, da conta e do administrador.
import * as Nuvem from "./nuvem.js";
import { PERSONAGENS } from "./personagens.js";
const $ = (s) => document.querySelector(s), esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const nova = () => [...crypto.getRandomValues(new Uint32Array(10))].map((n) => "abcdefghjkmnpqrstuvwxyz23456789"[n % 31]).join("");
let U = null, aberto = 0, feito = null;
export const entrar = () => `<form class="entra" id="fe"><div class="fig">${PERSONAGENS.ramos.svg}</div><h1>Missão PC-TO</h1><p class="mut">Entre para estudar</p>
  <label for="em">E-mail</label><input id="em" type="email" autocomplete="username" autocapitalize="none" required><label for="se">Senha</label><input id="se" type="password" autocomplete="current-password" required>
  <p class="erro" id="er" role="alert"></p><button class="btn full">Entrar</button></form>`;
export function tela() {
  const c = Nuvem.conta();
  return `<div class="card"><h2>${esc(c.nome)}</h2><p class="mut">${esc(c.email)}</p>${c.admin ? `<a class="btn full" href="#usuarios">Usuários</a>` : ""}</div>
  <form class="card" id="fs"><h2>Trocar senha</h2><label for="at">Senha atual</label><input id="at" type="password" autocomplete="current-password" required><label for="nv">Senha nova</label><input id="nv" type="password" autocomplete="new-password" minlength="8" required><p class="erro" id="er" role="alert"></p><button class="btn full">Trocar</button></form>
  <button class="btn sec full" data-c="sair">Sair da conta</button>`;
}
const quando = (t) => t ? "Entrou em " + new Date(t * 1000).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) : "Ainda não entrou";
export function usuarios() {
  if (!Nuvem.conta().admin) return tela();
  if (!U) { Nuvem.pedir("usuarios").then((r) => { U = r.usuarios; pinta(); }, (e) => { $("#view").innerHTML = `<div class="card"><p>${esc(e.message)}</p><button class="btn full" data-c="denovo">Tentar de novo</button></div>`; }); return `<div class="card">Carregando…</div>`; }
  return `${feito ? `<div class="card" role="status"><h2>Pronto para enviar</h2><p>${esc(feito.email)}<br>Senha: <b>${esc(feito.senha)}</b></p><button class="btn full" data-c="copiar">Copiar acesso</button></div>` : ""}
  <form class="card" id="fu"><h2>Novo usuário</h2><label for="no">Nome</label><input id="no" maxlength="60" autocomplete="off" required><label for="ue">E-mail</label><input id="ue" type="email" autocomplete="off" autocapitalize="none" required>
  <label for="us">Senha</label><input id="us" autocomplete="off" autocapitalize="none" minlength="8" required value="${nova()}"><p class="erro" id="er" role="alert"></p><button class="btn full">Criar usuário</button></form>
  <div class="card"><h2>${U.length} ${U.length > 1 ? "usuários" : "usuário"}</h2><ul class="list">${U.map((u) => `<li><button class="us" data-c="abre" data-i="${u.id}" aria-expanded="${aberto === u.id}"><b>${esc(u.nome)}</b>${u.admin ? ' <span class="tag">administrador</span>' : u.ativo ? "" : ' <span class="tag bad">bloqueado</span>'}<br><span class="mut">${esc(u.email)}<br>${quando(u.visto)}, ${u.aulas} aulas, ${u.questoes} questões</span></button>
  ${aberto === u.id && u.id !== Nuvem.conta().id ? `<div class="row"><button class="btn sec" data-c="senha" data-i="${u.id}">Nova senha</button><button class="btn sec" data-c="ativo" data-i="${u.id}">${u.ativo ? "Bloquear" : "Liberar"}</button></div><button class="btn sec full" style="margin-top:10px" data-c="perito" data-i="${u.id}">${u.perito ? "Tirar o Perito" : "Liberar o Perito"}</button>` : ""}</li>`).join("")}</ul></div>`;
}
const pinta = () => { if (location.hash === "#usuarios") $("#view").innerHTML = usuarios(); };
export const limpar = () => { U = feito = null; aberto = 0; };
export function ligar({ toast, entrou, saindo }) {
  document.addEventListener("submit", async (ev) => {
    const f = ev.target, b = f.querySelector("button.btn"); if (!["fe", "fs", "fu"].includes(f.id)) return; ev.preventDefault(); if (b.disabled) return; b.disabled = true; $("#er").textContent = "";
    try {
      if (f.id === "fe") await entrou(await Nuvem.entrar($("#em").value, $("#se").value));
      else if (f.id === "fs") { await Nuvem.pedir("senha", { atual: $("#at").value, nova: $("#nv").value }); f.reset(); toast("Senha trocada."); }
      else { const d = { acao: "criar", nome: $("#no").value, email: $("#ue").value.trim().toLowerCase(), senha: $("#us").value }; U = (await Nuvem.pedir("usuarios", d)).usuarios; feito = d; pinta(); scrollTo(0, 0); }
    } catch (e) { if (f.isConnected) $("#er").textContent = e.message; } finally { b.disabled = false; }
  });
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-c]"); if (!b || b.disabled) return; const a = b.dataset.c, i = +b.dataset.i;
    if (a === "abre") { aberto = aberto === i ? 0 : i; return pinta(); } if (a === "denovo") return pinta();
    if (a === "copiar") { const t = `Missão PC-TO: ${location.origin + location.pathname}\nE-mail: ${feito.email}\nSenha: ${feito.senha}`; try { await navigator.clipboard.writeText(t); toast("Copiado."); } catch { toast("Não consegui copiar. Selecione o texto e copie."); } return; }
    b.disabled = true;
    try {
      if (a === "sair") return await saindo();
      const u = U.find((x) => x.id === i), d = a === "senha" ? { acao: a, id: i, senha: nova() } : a === "perito" ? { acao: a, id: i, perito: !u.perito } : { acao: a, id: i, ativo: !u.ativo };
      U = (await Nuvem.pedir("usuarios", d)).usuarios; feito = a === "senha" ? { email: u.email, senha: d.senha } : null; pinta(); if (feito) scrollTo(0, 0); else toast(a === "perito" ? (d.perito ? "Perito liberado." : "Perito retirado.") : d.ativo ? "Liberado." : "Bloqueado.");
    } catch (e) { toast(esc(e.message)); } finally { b.disabled = false; }
  });
}
