// Lê aulas, sons e questões. No PC os arquivos são abertos; no site publicado vêm cifrados (separado/cifra.py troca CIFRADO).
const CIFRADO = true, CH = "pcto.chave", H = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
let pegar = null, K = null, IND = null, abrindo = null;
export const cifrado = CIFRADO, ligar = (f) => { pegar = f; }, esquecer = () => { K = IND = abrindo = null; try { localStorage.removeItem(CH); } catch { /* sem armazenamento */ } };
const buscar = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error("Arquivo não encontrado."); return r.arrayBuffer(); };
const decifrar = async (b) => crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, K, b.slice(12));
async function usar(hex) { K = await crypto.subtle.importKey("raw", Uint8Array.from(hex.match(/../g), (x) => parseInt(x, 16)), "AES-GCM", false, ["decrypt"]); IND = JSON.parse(new TextDecoder().decode(await decifrar(await buscar("c/i")))); }
async function abrir() {
  let h = null; try { h = localStorage.getItem(CH); } catch { /* sem armazenamento */ }
  if (h) { try { return await usar(h); } catch (e) { if (e.name !== "OperationError") throw e; } } // a chave mudou: pede a nova
  if (!pegar) throw Object.assign(new Error("Entre para estudar."), { semChave: true });
  h = await pegar(); if (!h) throw Object.assign(new Error("Entre para estudar."), { semChave: true });
  await usar(h); try { localStorage.setItem(CH, h); } catch { /* idem */ }
}
export async function ler(c) {
  if (!CIFRADO) return buscar(c);
  await (abrindo ??= abrir().catch((e) => { abrindo = null; throw e; }));
  if (!IND[c]) throw new Error("Arquivo não encontrado."); return decifrar(await buscar("c/" + IND[c]));
}
export const json = async (c) => JSON.parse(new TextDecoder().decode(await ler(c)));
export const som = async (c) => URL.createObjectURL(new Blob([await ler(c)], { type: "audio/mp4" }));
