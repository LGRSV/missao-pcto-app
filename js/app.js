// Missão PC-TO — app (UI). Dados no aparelho (localStorage).
import * as E from "./engine.js";
import { PERSONAGENS } from "./personagens.js";
import * as St from "./estado.js";
import * as Nuvem from "./nuvem.js";
import * as Conta from "./conta.js";
import * as Cofre from "./cofre.js";

const KEY = "pctoapp.v1";
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const hojeISO = () => E.localParts(Date.now()).iso;
const agoraMin = () => E.localParts(Date.now()).min;

let Q = null, PLANO = null, S = null, AULAS = [], BASE = null;
// Dois cargos no mesmo app; a escolha fica no aparelho. Aula em comum vale nos dois.
const CARGO = "missaopcto.modulo", cargo = () => { try { return Nuvem.conta().perito && localStorage.getItem(CARGO) === "perito" ? "perito" : "agente"; } catch { return "agente"; } };
let rapida = null, crono = null, quiz = { disc: "", idx: 0, modo: "treino" };
// o bloco de 50 min continua contando ao sair do app ou abrir uma aula
function guardarCrono() { try { if (crono) localStorage.setItem(KEY + ".crono", JSON.stringify(crono)); else localStorage.removeItem(KEY + ".crono"); } catch { /* sem armazenamento */ } }

// ------------------------------------------------------------------ estado
function carregar() {
  try { S = { ...St.estadoPadrao(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; }
  catch { S = St.estadoPadrao(); }
  S.cfg.lembretes = { ...E.DEFAULTS.lembretes, ...(S.cfg.lembretes || {}) };
  S.cfg.lembretes.ativos = { ...E.DEFAULTS.lembretes.ativos, ...(S.cfg.lembretes.ativos || {}) };
}
function salvar(enviar = true) { if (enviar) agendarNuvem(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Não foi possível salvar: " + e.message); } }

function toast(msg, ms = 3500) {
  const t = $("#toast"); t.innerHTML = msg; t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), ms);
}

// ------------------------------------------------------------------ derivados
const desempenho = () => St.desempenho(S, Q);
const minutosNoDia = (iso) => St.minutosNoDia(S, iso);
function minutosSemana() {
  const h = hojeISO(); const wd = (E.weekday(h) + 6) % 7; const seg = E.addDays(h, -wd);
  return S.sessoes.filter((s) => { const d = E.localParts(s.inicio).iso; return d >= seg && d <= h; }).reduce((x, s) => x + (s.min || 0), 0);
}
const sequencia = () => St.sequencia(S);
const metaDiariaMin = () => St.metaDiariaMin(S);
const marcos = () => St.marcos(S, PLANO);
const estadoMotor = () => St.paraMotor(S, Q, PLANO, hojeISO());
const resp = (n) => (S.respostas[n]?.apagada ? undefined : S.respostas[n]);
function mudarCfg() { S.cfgTs = Date.now(); salvar(); }

// ------------------------------------------------------------------ nuvem (PC de casa)
let tNuvem = null;
function agendarNuvem() { clearTimeout(tNuvem); if (Nuvem.ligado()) tNuvem = setTimeout(sincronizar, 1500); }
async function sincronizar() {
  try {
    await Nuvem.sincronizar(() => S, (n) => { const antes = JSON.stringify(S); S = { ...n, log: S.log, _fechouDia: S._fechouDia }; salvar(false); if (JSON.stringify(S) !== antes && !rapida && !document.activeElement?.matches("input,select")) render(); });
  } catch { /* sem internet ou PC desligado: fica no aparelho e vai na próxima */ }
}
function pesosFase() {
  const p = {};
  for (const d of PLANO.disciplinas) if (S.cfg.fase >= 2 || d.prioridade === "A") p[d.nome] = d.peso;
  return p;
}
function registrarSessao(s) {
  S.sessoes.push(s);
  // quem estudou "respondeu" aos lembretes do dia
  for (const id of ["rapida1", "rapida2", "revisao", "sequencia"]) {
    if (S.disparados[hojeISO() + ":" + id]) S.historico = E.registrarResposta(S.historico, id, true, hojeISO());
  }
  salvar();
}

// ------------------------------------------------------------------ lembretes (app aberto)
async function verificarLembretes() {
  if (!Nuvem.ligado()) return;
  if (Nuvem.CRONOS || Nuvem.comAvisos()) return; // o Cronos ou o servidor avisa, com o app aberto ou fechado
  const hoje = hojeISO(), min = agoraMin();
  // ontem: lembretes disparados e sem estudo depois contam como ignorados
  const ontem = E.addDays(hoje, -1);
  if (!S._fechouDia || S._fechouDia < ontem) {
    for (const id of ["rapida1", "rapida2"]) {
      if (S.disparados[ontem + ":" + id] && !minutosNoDia(ontem)) S.historico = E.registrarResposta(S.historico, id, false, ontem);
    }
    S._fechouDia = ontem;
  }
  const plano = E.planejarDia(estadoMotor(), hoje);
  for (const r of plano) {
    const chave = hoje + ":" + r.id; const t = E.hhmmToMin(r.hora);
    if (S.disparados[chave] || min < t || min > t + 90) continue;
    const dec = E.deveDisparar(r, { agoraMs: Date.now(), sessoes: S.sessoes, metaDiariaMin: metaDiariaMin() });
    S.disparados[chave] = dec.ok ? "enviado" : "pulado";
    S.log.unshift({ quando: new Date().toISOString(), id: r.id, titulo: r.titulo, ok: dec.ok, motivo: dec.motivo || "" });
    S.log = S.log.slice(0, 60);
    if (dec.ok) await notificar(r);
  }
  salvar();
}
async function notificar(r) {
  try {
    if ("Notification" in window && Notification.permission === "granted") {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) { await reg.showNotification(r.titulo, { body: r.corpo, icon: "icons/icon-192.png", data: { abrir: r.abrir }, tag: r.id }); return; }
      new Notification(r.titulo, { body: r.corpo });
      return;
    }
  } catch { /* cai no aviso interno */ }
  toast(`<b>${esc(r.titulo)}</b><br>${esc(r.corpo)} <a href="${r.abrir}">Abrir</a>`, 8000);
}

const CCBY = `<a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" target="_blank" rel="noopener">CC BY 4.0</a>, adaptada`, CC0 = "domínio público";
const VOZES = [["ramos", "Lucas, de iluucasz", CCBY], ["clarice", "Thalia, de iluucasz", CCBY], ["raimundo", "Weber, de weberrodrigogomes-lgtm", CCBY], ["nonato", "TTS-Portuguese Corpus, de Edresson Casanova", CCBY], ["dante", "Cadu, da Nabu Casa", CC0], ["benicio", "Faber, da Nabu Casa", CC0], ["kaique", "Jeff, da Nabu Casa", CC0]];
const prof = (x) => PERSONAGENS[x.prof] || PERSONAGENS.ramos;

// ------------------------------------------------------------------ telas
const telas = {
  hoje() {
    const h = hojeISO();
    const prova = marcos().find((m) => m.nome.startsWith("Prova"));
    const prox = marcos().find((m) => m.data >= h);
    const venc = E.cartoesVencidos(S.cards, h).length;
    const feito = minutosNoDia(h), meta = metaDiariaMin(), seq = sequencia();
    const br = (iso) => iso.slice(8) + "/" + iso.slice(5, 7);
    const ordem = [...PLANO.disciplinas].sort((x, y) => x.prioridade.localeCompare(y.prioridade) || y.peso - x.peso);
    const paradas = ordem.map((d) => {
      const qs = Q.questoes.filter((q) => q.disc === d.nome);
      return { nome: d.nome, total: qs.length, n: qs.filter((q) => resp(q.n)).length };
    });
    const aula = AULAS.find((x) => !S.aulas[x.id]) || AULAS[0];
    const agora = paradas.findIndex((p) => p.n < p.total);
    const ALT = 100, W = 100, H = paradas.length * ALT;
    const pt = (i) => [i % 2 ? 100 : 0, i * ALT + ALT / 2];
    let rio = `M${pt(0).join(" ")}`;
    for (let i = 1; i < paradas.length; i++) { const [x0, y0] = pt(i - 1), [x1, y1] = pt(i); rio += ` C${x0} ${y0 + 74} ${x1} ${y1 - 74} ${x1} ${y1}`; }
    return `
    <div class="lado">
      <div class="cargos" ${Nuvem.conta().perito ? "" : "hidden"} role="group" aria-label="Cargo">${[["agente", "Agente"], ["perito", "Perito em engenharia elétrica"]].map(([c, n]) => `<button data-act="cargo" data-cargo="${c}" aria-pressed="${c === cargo()}">${n}</button>`).join("")}</div>
      <div class="topo"><div><h1>${E.diffDays(h, prova.data)} dias para a prova</h1>
        <p>${prox ? `${esc(prox.nome)}: ${br(prox.data)}` : ""}${seq ? ` · ${seq} ${seq > 1 ? "dias seguidos" : "dia seguido"}` : ""}</p></div>
        <div class="anel" style="--p:${Math.min(100, (feito / meta) * 100)}"><span><b>${feito}</b>de ${meta} min</span></div></div>
      <section class="missao"><div><h2>${esc(aula.titulo)}</h2><p>${aula.min} min com ${esc(prof(aula).nome)} e Téo</p></div>
        <a class="btn" href="aula.html?a=${aula.id}">${S.aulas[aula.id] ? "Rever" : "Assistir"}</a><div class="fig">${prof(aula).svg}</div></section>
      <div class="linha"><a class="btn sec" href="#estudar?rapida=1">Treino de 10 min</a>${venc ? `<a class="btn sec" href="#estudar?rapida=1">Revisar ${venc}</a>` : ""}</div>
    </div>
    <div class="trilha" style="height:${H}px"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${rio}" fill="none" stroke="var(--linha)" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>
      ${paradas.map((p, i) => `<button class="parada ${i % 2 ? "dir" : "esq"} ${i === agora ? "agora" : ""}" style="top:${i * ALT + (ALT - 52) / 2}px" data-act="disc" data-d="${esc(p.nome)}">
        <span class="no" style="--p:${(p.n / p.total) * 100}">${i + 1}</span><span class="rot"><b>${esc(p.nome.split(" / ")[0])}</b><small>${((n) => (n ? `${n} aula${n > 1 ? "s" : ""} · ` : ""))(AULAS.filter((x) => x.disc === p.nome).length)}${p.n} de ${p.total} questões</small></span></button>`).join("")}</div>`;
  },

  materia(params) {
    const d = PLANO.disciplinas.find((x) => x.nome === params.get("d")); if (!d) return telas.hoje();
    const qs = Q.questoes.filter((q) => q.disc === d.nome), n = qs.filter((q) => resp(q.n)), c = n.filter((q) => resp(q.n).correta).length;
    const aulas = AULAS.filter((x) => x.disc === d.nome), dest = aulas.find((x) => !S.aulas[x.id]) || aulas[0];
    return `<div class="topo"><div><p><a href="#hoje">Trilha</a></p><h1>${esc(d.nome)}</h1></div></div>
    ${dest ? `<section class="missao"><div><h2>${esc(dest.titulo)}</h2><p>${dest.min} min com ${esc(prof(dest).nome)}${S.aulas[dest.id] ? " · já assistida" : ""}</p></div>
      <a class="btn" href="aula.html?a=${dest.id}">${S.aulas[dest.id] ? "Rever" : "Assistir"}</a><div class="fig">${prof(dest).svg}</div></section><br>` : ""}
    ${aulas.length > 1 ? `<div class="card"><h2>Aulas</h2><ul class="list">${aulas.map((x) => `<li><a class="linha-aula" href="aula.html?a=${x.id}"><b>${esc(x.titulo)}</b><small>${x.min} min${S.aulas[x.id] ? " · vista" : ""}</small></a></li>`).join("")}</ul></div>` : ""}
    <div class="card"><div class="row"><div class="kpi"><b>${n.length}/${qs.length}</b><small>questões feitas</small></div><div class="kpi"><b>${n.length ? Math.round((c / n.length) * 100) + "%" : "–"}</b><small>acerto</small></div></div>
      <button class="btn full" style="margin-top:14px" data-act="fazer" data-d="${esc(d.nome)}">${n.length ? "Continuar questões" : "Fazer questões"}</button></div>`;
  },

  estudar(params) {
    if (params.get("rapida") && !rapida) iniciarRapida();
    if (rapida) return telaRapida();
    const discs = PLANO.disciplinas.map((d) => `<option>${esc(d.nome)}</option>`).join("");
    return `
    <div class="card"><h2>Sessão rápida</h2><p class="small mut">10 a 15 min: primeiro os flashcards vencidos, depois questões do seu ponto mais fraco.</p>
      <button class="btn full" data-act="rapida">Começar sessão rápida</button></div>
    <div class="card"><h2>Bloco de estudo (50 + 10)</h2>
      ${crono ? `<div class="timer" id="tm">--:--</div><p class="center small mut">${esc(crono.disc)} · ${crono.pausa ? "intervalo" : "estudo"}</p>
        <div class="row"><button class="btn sec" data-act="crono-pausar">${crono.parado ? "Continuar" : "Pausar"}</button>
        <button class="btn" data-act="crono-fim">Concluir bloco</button></div>`
      : `<label>Disciplina</label><select id="cdisc">${discs}</select><br><br>
         <button class="btn full" data-act="crono-ini">Iniciar 50 min</button>`}</div>
    <div class="card"><h2>Flashcards</h2><p class="small mut">${S.cards.length} cartões · ${E.cartoesVencidos(S.cards, hojeISO()).length} vencidos hoje.
      Erros nas questões viram cartões automaticamente (revisão em D+1, D+7, D+30 e D+60).</p></div>`;
  },

  questoes() {
    const discs = [...new Set(Q.questoes.map((q) => q.disc))];
    const lista = Q.questoes.filter((q) => !quiz.disc || q.disc === quiz.disc);
    if (quiz.idx >= lista.length) quiz.idx = 0;
    const q = lista[quiz.idx]; const r = resp(q.n);
    const feitas = Object.values(St.respondidas(S)), tot = feitas.length, cert = feitas.filter((x) => x.correta).length;
    return `
    <div class="card"><div class="row">
      <div class="kpi"><b>${cert}/${tot}</b><small>acertos</small></div>
      <div class="kpi"><b>${tot ? Math.round((cert / tot) * 100) : 0}%</b><small>aproveitamento</small></div></div>
      <label>Disciplina</label><select id="qdisc"><option value="">Todas (${Q.questoes.length} questões)</option>
      ${discs.map((d) => `<option ${d === quiz.disc ? "selected" : ""}>${esc(d)}</option>`).join("")}</select></div>
    <div class="card">
      <span class="tag">Questão ${String(q.n).padStart(2, "0")}</span><span class="tag">${esc(q.disc)}</span>${q.prev ? `<span class="tag warn">${esc(q.prev)}</span>` : ""}
      ${q.texto ? `<details><summary class="small">Ver Texto I</summary><div class="texto">${esc(Q.texto_I.replace(/<br\/>/g, "\n"))}</div></details>` : ""}
      <p><b>${esc(q.enun)}</b></p>
      ${q.opts.map((o, i) => { const L = "ABCDE"[i]; let c = "";
        if (r) c = L === q.resp ? "ok" : (L === r.marcada ? "bad" : "");
        return `<button class="opt ${c}" data-act="resp" data-n="${q.n}" data-l="${L}" ${r ? "disabled" : ""}><b>${L})</b> ${esc(o)}</button>`; }).join("")}
      ${r ? `<div class="resposta"><b>${r.correta ? "Acertou" : "Errou"}. Resposta: ${q.resp}</b>
        <p>${esc(q.com)}</p><p class="small mut"><b>Base:</b> ${esc(q.base)}</p>
        <button class="btn sec full" data-act="card" data-n="${q.n}">Virar flashcard</button>
        <button class="btn sec full" style="margin-top:8px" data-act="refazer" data-n="${q.n}">Refazer esta questão</button></div>` : ""}
      <div class="row" style="margin-top:10px"><button class="btn sec" data-act="qprev">Anterior</button><button class="btn" data-act="qnext">Próxima</button></div>
      <p class="small mut">${quiz.idx + 1} de ${lista.length}</p></div>`;
  },

  plano() {
    const des = desempenho();
    const blocos = E.distribuirBlocos(S.cfg.horasSemana, pesosFase(), des, S.cfg.metaAcerto);
    const h = hojeISO(); const wd = (E.weekday(h) + 6) % 7; const seg = E.addDays(h, -wd);
    const sem = E.montarSemana(blocos, seg);
    const nomes = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
    return `
    <div class="card"><h2>Meta semanal</h2>
      <label>Horas por semana: <b id="hval">${S.cfg.horasSemana} h</b></label>
      <input type="range" id="horas" min="4" max="20" step="1" value="${S.cfg.horasSemana}">
      <label>Fase</label><select id="fase">
        <option value="1" ${S.cfg.fase == 1 ? "selected" : ""}>Base: só as principais</option>
        <option value="2" ${S.cfg.fase == 2 ? "selected" : ""}>Edital: todas as matérias</option>
        <option value="3" ${S.cfg.fase == 3 ? "selected" : ""}>Reta final</option></select>
      <p class="small mut">O ciclo é recalculado na hora. Disciplina com acerto abaixo da meta (${Math.round(S.cfg.metaAcerto * 100)}%) ganha mais blocos.</p></div>
    <div class="card"><h2>Blocos da semana (${S.cfg.horasSemana} h)</h2><ul class="list">
      ${Object.entries(blocos).sort((a, b) => b[1] - a[1]).map(([d, n]) => `<li>${esc(d)} <b style="float:right">${n}</b>
        ${des[d] != null ? `<br><span class="small mut">acerto atual: ${Math.round(des[d] * 100)}%</span>` : ""}</li>`).join("")}</ul></div>
    <div class="card"><h2>Distribuição nos dias</h2><ul class="list">
      ${sem.map((d) => `<li><b>${nomes[E.weekday(d.data)]} ${d.data.slice(8)}/${d.data.slice(5, 7)}</b> · ${d.blocos.map(esc).join(" → ") || "—"}</li>`).join("")}</ul></div>`;
  },

  conta: Conta.tela, usuarios: Conta.usuarios,

  lembretes() {
    const c = S.cfg.lembretes; const h = hojeISO();
    const hojeP = E.planejarDia(estadoMotor(), h), amanhaP = E.planejarDia(estadoMotor(), E.addDays(h, 1));
    const perm = "Notification" in window ? Notification.permission : "indisponível";
    const instalado = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    const item = (r) => `<li><b>${r.hora}</b> · ${esc(r.titulo)} ${r.ajustado ? `<span class="tag ok">${esc(r.motivo)}</span>` : ""}<br><span class="small mut">${esc(r.corpo)}</span></li>`;
    const tg = (id, nome) => `<label style="display:flex;gap:8px;align-items:center;color:var(--txt)"><input type="checkbox" style="width:auto" data-tg="${id}" ${c.ativos[id] ? "checked" : ""}> ${nome}</label>`;
    return `
    <div class="card"><h2>Lembretes no celular</h2><button class="btn sec full" style="margin-top:10px" data-act="ics">Pôr 14 dias no Calendário</button></div>
    <div class="card"><h2>Horários</h2>
      <div class="row"><div><label>Revisão</label><input type="time" data-h="revisao" value="${c.revisao}"></div>
      <div><label>Sessão rápida 1</label><input type="time" data-h="rapida1" value="${c.rapida1}"></div>
      <div><label>Sessão rápida 2</label><input type="time" data-h="rapida2" value="${c.rapida2}"></div></div>
      <div class="row"><div><label>Silêncio de</label><input type="time" data-h="silencioIni" value="${c.silencioIni}"></div>
      <div><label>até</label><input type="time" data-h="silencioFim" value="${c.silencioFim}"></div>
      <div><label>Máx. por dia</label><input type="number" min="1" max="8" data-h="maxDia" value="${c.maxDia}"></div></div>
      ${tg("revisao", "Revisão da manhã")}${tg("rapida1", "Sessão rápida 1")}${tg("rapida2", "Sessão rápida 2")}${tg("sequencia", "Salvar sequência (20h)")}${tg("prazos", "Prazos do concurso")}</div>
    <div class="card"><h2>Hoje</h2>${hojeP.length ? `<ul class="list">${hojeP.map(item).join("")}</ul>` : `<p class="mut small">Nenhum lembrete necessário hoje.</p>`}
      <h3>Amanhã (previsão)</h3>${amanhaP.length ? `<ul class="list">${amanhaP.map(item).join("")}</ul>` : `<p class="mut small">Nenhum por enquanto.</p>`}</div>`;
  },

  mais() {
    const ms = marcos(), h = hojeISO(), br = (iso) => iso.split("-").reverse().join("/");
    const meu = ms.find((m) => m.nome.startsWith("Prova")).data, ps = PLANO.provas.map((p) => ({ ...p, data: p.data || meu }));
    return `
    <div class="card"><h2>Dias de prova</h2><ul class="list">
      ${ps.map((p) => { const bate = ps.filter((x) => x !== p && x.data === p.data).map((x) => x.nome); return `<li><b>${esc(p.nome)}${p.meu ? " (o seu)" : ""}</b><br>${br(p.data)}, ${p.turno} <span class="tag ${bate.length ? "bad" : "ok"}">${bate.length ? "choca com " + esc(bate.join(" e ")) : "não choca"}</span></li>`; }).join("")}</ul></div>
    <div class="card"><h2>Calendário do concurso</h2><ul class="list">
      ${ms.map((m) => `<li><b>${esc(m.nome)}</b> <span class="tag ${m.status === "confirmado" ? "ok" : m.status === "previsto" ? "warn" : ""}">${m.status}</span><br>
        <span class="small mut">${br(m.data)} · ${E.diffDays(h, m.data) >= 0 ? "faltam " + E.diffDays(h, m.data) + " dias" : "passou"} · ${esc(m.fonte || "")}</span>
        ${m.status !== "confirmado" ? `<br><input type="date" data-marco="${esc(m.nome)}" value="${m.data}" style="margin-top:6px">` : ""}</li>`).join("")}</ul></div>
    <div class="linha" style="margin:0 0 14px"><a class="btn" href="#conta">Minha conta</a><a class="btn sec" href="#lembretes">Lembretes</a></div>
    <div class="card"><h2>Fontes gratuitas</h2><ul class="list">${PLANO.fontes.map((f) => `<li><span class="small mut">${esc(f.para)}</span><br><a href="${f.url}" target="_blank" rel="noopener">${esc(f.nome)}</a></li>`).join("")}</ul></div>
    <div class="card"><h2>Vozes das aulas</h2><p class="small mut">${VOZES.map(([p, v, l]) => `${esc(PERSONAGENS[p].nome)}: ${v}, ${l}`).join("<br>")}</p></div>
    <div class="card"><h2>Ajustes</h2>
      <label>Meta de acerto</label><select id="meta">${[0.6, 0.7, 0.8].map((v) => `<option value="${v}" ${S.cfg.metaAcerto == v ? "selected" : ""}>${v * 100}%</option>`).join("")}</select>
      <div class="row"><button class="btn sec" data-act="exportar">Exportar backup</button>
      <label class="btn sec" style="margin:0">Importar backup<input type="file" id="imp" accept="application/json" hidden></label></div></div>`;
  },
};

// ------------------------------------------------------------------ sessão rápida
function iniciarRapida() {
  const h = hojeISO();
  const cards = E.cartoesVencidos(S.cards, h).slice(0, 20).map((c) => ({ tipo: "card", c }));
  let itens = cards;
  if (itens.length < 10) {
    const fraca = E.disciplinaMaisFraca(desempenho());
    const livres = Q.questoes.filter((q) => !resp(q.n)); // primeiro a matéria mais fraca, depois as outras até dar 10
    const resto = [...livres.filter((q) => q.disc === fraca), ...livres.filter((q) => q.disc !== fraca)].slice(0, 10 - itens.length);
    itens = itens.concat(resto.map((q) => ({ tipo: "q", q })));
  }
  rapida = { itens, i: 0, inicio: Date.now(), virado: false, feitas: 0, certas: 0 };
}
function telaRapida() {
  const it = rapida.itens[rapida.i];
  if (!it) return `<div class="card"><h2>Sessão concluída </h2><p>${rapida.feitas} itens · ${rapida.certas} certos.</p>
    <button class="btn full" data-act="rapida-fim">Registrar e voltar</button></div>`;
  const prog = `<p class="small mut">Item ${rapida.i + 1} de ${rapida.itens.length} · ${Math.round((Date.now() - rapida.inicio) / 60000)} min</p>`;
  if (it.tipo === "card") return `<div class="card"><h2>Flashcard</h2>${prog}
    <div class="flash">${esc(rapida.virado ? it.c.verso : it.c.frente)}</div><br>
    ${rapida.virado ? `<div class="row"><button class="btn sec" data-act="card-errei">Errei</button><button class="btn" data-act="card-acertei">Acertei</button></div>`
      : `<button class="btn full" data-act="virar">Mostrar resposta</button>`}
    <br><button class="btn sec full" data-act="rapida-fim">Encerrar sessão</button></div>`;
  const q = it.q;
  return `<div class="card"><h2>Questão ${q.n}</h2>${prog}<span class="tag">${esc(q.disc)}</span><p><b>${esc(q.enun)}</b></p>
    ${q.opts.map((o, i) => `<button class="opt" data-act="rq" data-l="${"ABCDE"[i]}"><b>${"ABCDE"[i]})</b> ${esc(o)}</button>`).join("")}
    <button class="btn sec full" data-act="rapida-fim">Encerrar sessão</button></div>`;
}
function fimRapida() {
  const min = Math.max(1, Math.round((Date.now() - rapida.inicio) / 60000));
  if (rapida.feitas) registrarSessao({ inicio: rapida.inicio, fim: Date.now(), min, tipo: "rapida", feitas: 0, certas: 0 });
  toast(`Sessão registrada: ${min} min.`); rapida = null; location.hash = "#hoje";
}

// ------------------------------------------------------------------ respostas e cartões
function responder(n, L) {
  const q = Q.questoes.find((x) => x.n == n); const correta = L === q.resp;
  S.respostas[n] = { marcada: L, correta, data: hojeISO(), ts: Date.now() };
  if (!correta) criarCartao(q, false);
  salvar(); return correta;
}
function criarCartao(q, avisar = true) {
  const id = "q" + q.n;
  if (S.cards.find((c) => c.id === id)) { if (avisar) toast("Esse flashcard já existe."); return; }
  const verso = `${q.opts["ABCDE".indexOf(q.resp)]}\n\n${q.base}`;
  S.cards.push({ ...E.novoCartao(id, `${q.disc}: ${q.enun}`, verso, hojeISO(), "erro"), ts: Date.now() });
  salvar(); if (avisar) toast("Flashcard criado: revisão amanhã.");
}

// ------------------------------------------------------------------ eventos
document.addEventListener("click", async (ev) => {
  const b = ev.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act;
  if (a === "rapida") { iniciarRapida(); render(); }
  else if (a === "virar") { rapida.virado = true; render(); }
  else if (a === "card-acertei" || a === "card-errei") {
    const it = rapida.itens[rapida.i]; const ok = a === "card-acertei";
    const idx = S.cards.findIndex((c) => c.id === it.c.id);
    if (idx >= 0) S.cards[idx] = { ...E.revisarCartao(S.cards[idx], ok, hojeISO()), ts: Date.now() };
    rapida.feitas++; if (ok) rapida.certas++; rapida.i++; rapida.virado = false; salvar(); render();
  }
  else if (a === "rq") {
    const it = rapida.itens[rapida.i]; const ok = responder(it.q.n, b.dataset.l);
    rapida.feitas++; if (ok) rapida.certas++;
    toast(ok ? "Certo!" : `Resposta: ${it.q.resp}. ${esc(it.q.com)}`, ok ? 1500 : 7000);
    rapida.i++; render();
  }
  else if (a === "rapida-fim") fimRapida();
  else if (a === "cargo") { try { localStorage.setItem(CARGO, b.dataset.cargo); } catch { /* sem armazenamento */ } quiz = { ...quiz, disc: "", idx: 0 }; rapida = null; usarCargo(); render(); scrollTo(0, 0); }
  else if (a === "resp") { responder(b.dataset.n, b.dataset.l); render(); }
  else if (a === "refazer") { S.respostas[b.dataset.n] = { apagada: true, ts: Date.now() }; salvar(); render(); }
  else if (a === "card") criarCartao(Q.questoes.find((x) => x.n == b.dataset.n));
  else if (a === "disc") { location.hash = "#materia?d=" + encodeURIComponent(b.dataset.d); scrollTo(0, 0); }
  else if (a === "fazer") { quiz.disc = b.dataset.d; quiz.idx = 0; location.hash = "#questoes"; scrollTo(0, 0); }
  else if (a === "qnext") { quiz.idx++; render(); }
  else if (a === "qprev") { quiz.idx = Math.max(0, quiz.idx - 1); render(); }
  else if (a === "crono-ini") { crono = { disc: $("#cdisc").value, inicio: Date.now(), acumulado: 0, desde: Date.now(), parado: false }; guardarCrono(); render(); }
  else if (a === "crono-pausar") {
    if (crono.parado) { crono.desde = Date.now(); crono.parado = false; }
    else { crono.acumulado += Date.now() - crono.desde; crono.parado = true; }
    guardarCrono(); render();
  }
  else if (a === "crono-fim") {
    const ms = crono.acumulado + (crono.parado ? 0 : Date.now() - crono.desde); const min = Math.min(50, Math.max(1, Math.round(ms / 60000))); // esquecido aberto, conta só o bloco
    registrarSessao({ inicio: crono.inicio, fim: Date.now(), min, tipo: "bloco", disc: crono.disc });
    toast(`Bloco registrado: ${min} min de ${esc(crono.disc)}.`); crono = null; guardarCrono(); render();
  }
  else if (a === "ics") {
    const h = hojeISO(); const dias = [];
    for (let i = 0; i < 14; i++) { const d = E.addDays(h, i); dias.push({ data: d, lembretes: E.planejarDia(estadoMotor(), d).filter((r) => r.tipo !== "sequencia") }); }
    baixar("missao-pcto-lembretes.ics", E.gerarICS(dias), "text/calendar");
    toast("Arquivo .ics gerado. Abra no iPhone e toque em “Adicionar todos”.", 6000);
  }
  else if (a === "exportar") baixar(`missao-pcto-backup-${hojeISO()}.json`, JSON.stringify(S), "application/json");
});
document.addEventListener("change", (ev) => {
  const t = ev.target;
  if (t.id === "qdisc") { quiz.disc = t.value; quiz.idx = 0; render(); }
  else if (t.id === "horas") { S.cfg.horasSemana = +t.value; mudarCfg(); render(); }
  else if (t.id === "fase") { S.cfg.fase = +t.value; mudarCfg(); render(); }
  else if (t.id === "meta") { S.cfg.metaAcerto = +t.value; mudarCfg(); }
  else if (t.dataset.h) { S.cfg.lembretes[t.dataset.h] = t.dataset.h === "maxDia" ? +t.value : t.value; mudarCfg(); render(); }
  else if (t.dataset.tg) { S.cfg.lembretes.ativos[t.dataset.tg] = t.checked; mudarCfg(); render(); }
  else if (t.dataset.marco) { S.marcosEditados[t.dataset.marco] = { data: t.value }; mudarCfg(); render(); }
  else if (t.id === "imp" && t.files[0]) {
    t.files[0].text().then((txt) => { S = { ...St.estadoPadrao(), ...JSON.parse(txt) }; salvar(); toast("Backup importado."); render(); })
      .catch(() => toast("Arquivo inválido."));
  }
});
document.addEventListener("input", (ev) => { if (ev.target.id === "horas") $("#hval").textContent = ev.target.value + " h"; });

function baixar(nome, conteudo, tipo) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement("a"); a.href = url; a.download = nome; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
}

// ------------------------------------------------------------------ roteamento
function render() {
  const dentro = Nuvem.ligado(); document.body.classList.toggle("fora", !dentro);
  if (!dentro) { if (!$("#fe")) $("#view").innerHTML = Conta.entrar(); $("#view").className = "entrada"; return; }
  const [rota, qs] = (location.hash.slice(1) || "hoje").split("?");
  const tela = telas[rota] ? rota : "hoje";
  $("#view").className = tela;
  $("#view").innerHTML = telas[tela](new URLSearchParams(qs || ""));
  document.querySelectorAll("nav a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + ({ materia: "hoje", lembretes: "mais", conta: "mais", usuarios: "mais" }[tela] || tela)));
  if (crono && tela === "estudar") tick();
}
function tick() {
  const el = $("#tm"); if (!el || !crono) return;
  const ms = crono.acumulado + (crono.parado ? 0 : Date.now() - crono.desde);
  const rest = Math.max(0, 50 * 60000 - ms);
  el.textContent = `${String(Math.floor(rest / 60000)).padStart(2, "0")}:${String(Math.floor((rest % 60000) / 1000)).padStart(2, "0")}`;
  if (rest === 0 && !crono.avisado) { crono.avisado = true; notificar({ id: "bloco", titulo: "Bloco concluído", corpo: "Hora do intervalo de 10 min.", abrir: "#estudar" }); }
}
window.addEventListener("hashchange", render);
window.addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); }); // voltou da aula: relê o que foi feito
setInterval(() => { tick(); }, 1000);
setInterval(() => { verificarLembretes(); }, 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { verificarLembretes(); render(); sincronizar(); } });

// ------------------------------------------------------------------ início
async function conteudo() {
  BASE = await Promise.all(["aulas/lista.json", "data/questoes.json", "data/plano.json", "data/perito.json"].map(Cofre.json));
  usarCargo();
}
function usarCargo() {
  const [aulas, q, plano, per] = BASE, p = cargo() === "perito";
  AULAS = p ? per.aulas : aulas; Q = { ...q, questoes: p ? per.questoes : q.questoes }; PLANO = { ...(p ? per.plano : plano) };
  PLANO.disciplinas = PLANO.disciplinas.filter((d) => !d.foraDoEdital);
  Q.questoes = Q.questoes.filter((q) => PLANO.disciplinas.some((d) => d.nome === q.disc));
}
(async function init() {
  carregar(); Cofre.ligar(Nuvem.chave);
  try { crono = JSON.parse(localStorage.getItem(KEY + ".crono")); } catch { crono = null; }
  if (Nuvem.ligado()) await conteudo().catch((e) => { if (Nuvem.ligado()) throw e; });
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  Conta.ligar({ toast,
    async entrou(outro) { await conteudo(); if (outro) { S = St.estadoPadrao(); localStorage.removeItem(KEY); carregar(); } Conta.limpar(); await sincronizar(); location.hash = "#hoje"; render(); scrollTo(0, 0); },
    async saindo() { await Nuvem.sincronizar(() => S, () => {}); await Nuvem.sair(); clearTimeout(tNuvem); rapida = crono = null; guardarCrono(); localStorage.removeItem(KEY); S = St.estadoPadrao(); carregar(); Conta.limpar(); location.hash = ""; render(); } });
  addEventListener("saiu", () => { Conta.limpar(); render(); }); addEventListener("cargo", () => { usarCargo(); quiz = { ...quiz, disc: "", idx: 0 }; rapida = null; render(); });
  render(); verificarLembretes(); sincronizar();
})().catch((e) => { if (e.semChave) return location.replace("../missao-pcto-app/"); $("#view").innerHTML = `<div class="card">Erro ao carregar: ${esc(e.message)}</div>`; });
