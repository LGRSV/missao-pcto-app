// Contas sobre o estado do aluno, sem tela: usadas pelo app e pelo servidor de avisos.
import * as E from "./engine.js";

export const hojeISO = (ms = Date.now()) => E.localParts(ms).iso;
export function estadoPadrao() {
  return { cfg: { horasSemana: E.DEFAULTS.horasSemana, fase: 2, metaAcerto: E.DEFAULTS.metaAcerto, lembretes: structuredClone(E.DEFAULTS.lembretes) }, cfgTs: 0,
    cards: [], respostas: {}, sessoes: [], revisoes: [], historico: {}, disparados: {}, aulas: {}, log: [], marcosEditados: {}, criado: hojeISO() };
}
export const respondidas = (S) => Object.fromEntries(Object.entries(S.respostas).filter(([, r]) => !r.apagada));
export function desempenho(S, Q) {
  const por = {}, soma = (d, c, t) => { por[d] ??= { c: 0, t: 0 }; por[d].c += c; por[d].t += t; };
  const resp = respondidas(S);
  for (const q of Q.questoes) if (resp[q.n]) soma(q.disc, resp[q.n].correta ? 1 : 0, 1);
  for (const s of S.sessoes) if (s.disc && s.feitas) soma(s.disc, s.certas || 0, s.feitas);
  return Object.fromEntries(Object.entries(por).map(([d, v]) => [d, v.c / v.t]));
}
export const minutosNoDia = (S, iso) => S.sessoes.filter((s) => E.localParts(s.inicio).iso === iso).reduce((a, s) => a + (s.min || 0), 0);
export function sequencia(S, hoje = hojeISO()) {
  let n = 0, d = hoje; if (!minutosNoDia(S, d)) d = E.addDays(d, -1);
  while (minutosNoDia(S, d) > 0) { n++; d = E.addDays(d, -1); }
  return n;
}
export const metaDiariaMin = (S) => Math.round((S.cfg.horasSemana * 60) / 6);
export const marcos = (S, PLANO) => PLANO.marcos.map((m) => ({ ...m, ...(S.marcosEditados[m.nome] || {}) }));
export const paraMotor = (S, Q, PLANO, hoje) => ({ cfg: S.cfg.lembretes, cards: S.cards, revisoes: S.revisoes, sessoes: S.sessoes,
  historico: S.historico, marcos: marcos(S, PLANO), sequencia: sequencia(S, hoje), desempenho: desempenho(S, Q) });

// Junta o que foi feito em dois aparelhos sem perder nada: em cada item vale o mais novo.
export function juntar(a, b) {
  const p = estadoPadrao(); a = { ...p, ...a }; b = { ...p, ...b };
  const novo = (x, y) => (!x ? y : !y ? x : (y.ts || 0) > (x.ts || 0) ? y : x);
  const mapa = (x, y) => { const o = {}; for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) o[k] = novo(x[k], y[k]); return o; };
  const lista = (x, y, ch) => Object.values(mapa(Object.fromEntries(x.map((i) => [ch(i), i])), Object.fromEntries(y.map((i) => [ch(i), i]))));
  const c = (b.cfgTs || 0) > (a.cfgTs || 0) ? b : a;
  return { ...a, cfg: c.cfg, cfgTs: c.cfgTs || 0, marcosEditados: c.marcosEditados, respostas: mapa(a.respostas, b.respostas), aulas: mapa(a.aulas, b.aulas),
    cards: lista(a.cards, b.cards, (i) => i.id), sessoes: lista(a.sessoes, b.sessoes, (i) => i.inicio).sort((x, y) => x.inicio - y.inicio),
    revisoes: a.revisoes.length >= b.revisoes.length ? a.revisoes : b.revisoes, historico: { ...a.historico, ...b.historico },
    disparados: { ...a.disparados, ...b.disparados }, criado: a.criado < b.criado ? a.criado : b.criado };
}
