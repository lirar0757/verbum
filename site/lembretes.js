// Lembretes do Pantufo neste aparelho: pede a permissão, registra o aparelho na conta e guarda a hora escolhida.
import * as N from './nuvem.js';
import { ios, aberto, dentroDe } from './pwa.js';

const HORA = 'verbum.lembrete', NAO = 'verbum.lembreteNao', PADRAO = 20;
const ler = k => { try { return localStorage.getItem(k); } catch { return null; } };
const por = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
const tem = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export const hora = () => +ler(HORA) || PADRAO;
// 'instalar' (iPhone fora do app), 'sem' (navegador não recebe avisos), 'negado', 'ligado' ou 'desligado'.
export const situacao = () => dentroDe() || (ios && !aberto()) ? 'instalar' : !tem ? 'sem' : Notification.permission === 'denied' ? 'negado' : ler(HORA) && Notification.permission === 'granted' ? 'ligado' : 'desligado';
export const convidar = () => situacao() === 'desligado' && !ler(NAO);
export const recusar = () => por(NAO, '1');

// A chave é buscada antes do toque: o iPhone só aceita o pedido de permissão logo depois dele.
let chave;
export const preparar = async () => { if (tem && !chave) chave = await N.chaveLembrete(); };
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const inscricao = async () => tem ? (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription() : null;

async function registrar(h) {
  await preparar();
  if (!chave) throw Error('lembretes ainda não ligados no servidor');
  const r = await navigator.serviceWorker.ready, k = bytes(chave);
  let s = await r.pushManager.getSubscription();
  if (s?.options?.applicationServerKey && String(new Uint8Array(s.options.applicationServerKey)) !== String(k)) { await s.unsubscribe(); s = null; }
  s ||= await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
  const { endpoint, keys } = s.toJSON();
  await N.salvarLembrete(endpoint, keys.p256dh, keys.auth, h, Intl.DateTimeFormat().resolvedOptions().timeZone || '');
  por(HORA, h); por(NAO, '1');
}
// Devolve false se a pessoa não permitiu.
export async function ligar(h) {
  if (await Notification.requestPermission() !== 'granted') return false;
  await registrar(h);
  return true;
}
export async function desligar() {
  por(HORA, null);
  const s = await inscricao();
  if (s) { await s.unsubscribe(); await N.apagarLembrete(s.endpoint); }
}
// Ao abrir o app logado: renova o registro, que o celular às vezes troca, ou limpa um que sobrou.
export async function conferir() {
  if (situacao() === 'ligado') return registrar(hora());
  const s = await inscricao();
  if (s) { await s.unsubscribe(); await N.apagarLembrete(s.endpoint); }
}
// Avisa o service worker que hoje já teve leitura, mesmo sem internet, e tira da tela o lembrete que já chegou.
export async function leu(dia) {
  if (!tem) return;
  await (await caches.open('leitura')).put('/leu-hoje', new Response(dia));
  for (const n of await (await navigator.serviceWorker.getRegistration())?.getNotifications({ tag: 'leitura' }) || []) n.close();
}
