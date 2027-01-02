// Conta do usuário: e-mail e senha. O progresso fica no aparelho e no servidor, e um completa o outro.
import { juntar } from "./estado.js";
import { esquecer } from "./cofre.js";
const CH = "pctoapp.conta", ONDE = ["https://raw.githubusercontent.com/LGRSV/missao-pcto/servidor-pc/servidor.json", "https://api.github.com/repos/LGRSV/missao-pcto/contents/servidor.json?ref=servidor-pc"];
let N = {}; try { N = JSON.parse(localStorage.getItem(CH) || "{}"); } catch { /* sem armazenamento */ }
const guardar = () => { try { localStorage.setItem(CH, JSON.stringify(N)); } catch { /* idem */ } };
export const CRONOS = null, ligado = () => !!N.token, comAvisos = () => false, conta = () => N;
async function endereco(velho) {
  for (const o of ONDE) {
    try { const j = await (await fetch(o, { cache: "no-store" })).json(), u = j.url?.includes("trycloudflare") ? j.url : JSON.parse(atob(j.content)).url; if (u && u !== velho) return u; } catch { /* tenta o próximo */ }
  }
  if (velho) return velho; throw new Error("Sem ligação com o servidor. Tente de novo em alguns minutos.");
}
export async function pedir(rota, corpo, novaUrl) {
  if (!N.url || novaUrl) { N.url = await endereco(N.url); guardar(); }
  let r;
  try {
    r = await fetch(N.url + "/conta/" + rota, { method: corpo ? "POST" : "GET", headers: { "Content-Type": "application/json", ...(N.token ? { Authorization: "Bearer " + N.token } : {}) }, body: corpo && JSON.stringify(corpo), signal: AbortSignal.timeout(12000) });
    if (r.status >= 502) throw 0;
  } catch { if (novaUrl) throw new Error("Sem ligação com o servidor. Tente de novo em alguns minutos."); return pedir(rota, corpo, true); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && N.token) { N = { url: N.url, id: N.id }; guardar(); esquecer(); dispatchEvent(new Event("saiu")); }
  if (!r.ok) throw new Error(j.erro || "Erro " + r.status);
  return j;
}
// Devolve true se quem entrou é outra pessoa: o progresso que está no aparelho não é dela.
export async function entrar(email, senha) { const antes = N.id, j = await pedir("entrar", { email, senha }); N = { url: N.url, ...j }; guardar(); return antes !== j.id; }
export async function sair() { await pedir("sair", {}); N = { url: N.url }; guardar(); esquecer(); }
export const chave = async () => N.token ? (await pedir("chave")).chave : null; // abre as aulas cifradas
let rodando = null;
export function sincronizar(ler, aplicar) {
  if (!ligado()) return Promise.resolve(false);
  return rodando ??= (async () => {
    const dono = N.id;
    for (let i = 0; i < 3; i++) {
      const { estado, versao, perito } = await pedir("estado"); if (N.id !== dono) return false;
      if (!!perito !== !!N.perito) { N.perito = !!perito; guardar(); dispatchEvent(new Event("cargo")); } // o administrador liberou ou tirou o Perito
      const junto = estado ? juntar(ler(), estado) : ler(), r = await pedir("estado", { estado: { ...junto, log: [] }, versao });
      if (r.conflito) continue; if (N.id !== dono) return false;
      aplicar(estado ? juntar(ler(), junto) : ler()); return true;
    }
    return false;
  })().finally(() => { rodando = null; });
}
