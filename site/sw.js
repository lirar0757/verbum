// Service worker: faz o app e a Bíblia abrirem sem internet.
// As três constantes são preenchidas por ferramentas/publicar.py. Sem isso ('dev'), nada é guardado.
const VERSAO = "962ff32eff76";
const BIBLIA = "5f69921b46c9";
const CASCA = ["/app.js", "/cartao.js", "/config.js", "/dados/livros.json", "/desenhos.js", "/estilo.css", "/fontes/baloo2-1.woff2", "/fontes/fontes.css", "/fontes/literata-1.woff2", "/fontes/nunito-1.woff2", "/icones/apple-180.png", "/icones/icone-192.png", "/icones/icone-512.png", "/icones/mascara-192.png", "/icones/mascara-512.png", "/", "/logica.js", "/manifest.webmanifest", "/nuvem.js", "/pwa.js", "/vendor/supabase.js", "/lembretes.js", "/icones/lembrete-192.png", "/icones/aviso-96.png"];

const CACHE_APP = 'verbum-app-' + VERSAO, CACHE_BIBLIA = 'verbum-biblia-' + BIBLIA;

// A versão nova só entra se todos os arquivos chegarem; senão a antiga continua valendo.
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE_APP);
  await c.addAll(CASCA.map(u => new Request(u, { cache: 'reload' })));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('verbum-') && n !== CACHE_APP && n !== CACHE_BIBLIA) await caches.delete(n);
  await self.clients.claim();
})()));

async function livro(pedido) {
  const c = await caches.open(CACHE_BIBLIA), tem = await c.match(pedido);
  if (tem) return tem;
  const r = await fetch(pedido);
  if (r.ok) c.put(pedido, r.clone()).catch(() => {}); // sem espaço: segue só com a internet
  return r;
}
const doApp = async (chave, pedido) => (await (await caches.open(CACHE_APP)).match(chave)) || fetch(pedido);

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // Supabase, Google e qualquer outro site passam direto: nunca são lidos do cache nem guardados.
  if (VERSAO === 'dev' || e.request.method !== 'GET' || u.origin !== location.origin) return;
  // A volta do login (/?code=...) abre a página já guardada; o endereço com o código não é guardado.
  if (e.request.mode === 'navigate') { if (u.pathname === '/' || u.pathname === '/index.html') e.respondWith(doApp('/', e.request)); return; }
  if (u.search) return;
  if (u.pathname.startsWith('/dados/biblia/')) e.respondWith(livro(e.request));
  else if (CASCA.includes(u.pathname)) e.respondWith(doApp(u.pathname, e.request));
});

// O app manda a lista de livros; os que faltam são baixados aos poucos.
self.addEventListener('message', e => {
  if (VERSAO === 'dev' || !Array.isArray(e.data?.baixar)) return;
  const fila = e.data.baixar.filter(id => /^\w{3}$/.test(id)).map(id => `/dados/biblia/${id}.json`);
  const um = async () => { for (let u; (u = fila.shift());) try { await livro(new Request(u)); } catch { return; } };
  e.waitUntil(Promise.all([um(), um(), um()]));
});

/* ---------- lembrete de leitura ---------- */
self.addEventListener('push', e => e.waitUntil((async () => {
  let m; try { m = e.data.json(); } catch { m = {}; }
  // O servidor só avisa quem não leu. Isto cobre quem leu sem internet e ainda não sincronizou.
  const marca = await (await caches.open('leitura')).match('/leu-hoje'), d = new Date();
  if (marca && await marca.text() === `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`) {
    if (!/iPhone|iPad|Macintosh/.test(navigator.userAgent)) return;
    m = { titulo: 'O Pantufo já pode dormir', corpo: 'Sua leitura de hoje está feita. Até amanhã!' }; // a Apple exige mostrar algo a cada aviso
  }
  await self.registration.showNotification(m.titulo || 'O Pantufo está esperando você', { body: m.corpo || 'Vem ler o trecho de hoje.', tag: 'leitura', lang: 'pt-BR', icon: '/icones/lembrete-192.png', badge: '/icones/aviso-96.png' });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => {
  const [aba] = await clients.matchAll({ type: 'window' });
  return aba ? aba.focus() : clients.openWindow('/');
})()); });
