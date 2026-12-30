// Instalação, atualização e aviso para quem abriu dentro de outro app.
const ua = navigator.userAgent, raiz = document.documentElement, MARCA = 'verbum.instalado';
export const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const android = /Android/.test(ua);
export const aberto = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const lembrar = v => { try { v ? localStorage.setItem(MARCA, '1') : localStorage.removeItem(MARCA); } catch { /* sem armazenamento */ } };
const lembrado = () => { try { return !!localStorage.getItem(MARCA); } catch { return false; } };

// Nome do app que abriu o link por dentro, ou ''.
export const dentroDe = () => {
  if (aberto()) return '';
  for (const [r, n] of [[/Instagram/, 'Instagram'], [/FBAN|FBAV|FB_IAB|FBIOS/, 'Facebook'], [/musical_ly|Bytedance|TikTok/i, 'TikTok'], [/Snapchat/, 'Snapchat'], [/WhatsApp/, 'WhatsApp'], [/Twitter/, 'X'], [/LinkedInApp/, 'LinkedIn'], [/\bLine\//, 'Line']]) if (r.test(ua)) return n;
  return (android && /; wv\)/.test(ua)) || (ios && !/Safari\//.test(ua)) ? 'outro app' : '';
};

/* ---------- instalar ---------- */
let convite = null; // evento do Chrome que abre a instalação
const mostrarBotao = () => raiz.classList.toggle('instalavel', !aberto() && !lembrado() && !!(convite || ios || android));
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; lembrar(false); mostrarBotao(); }); // só dispara se não estiver instalado
addEventListener('appinstalled', () => { convite = null; lembrar(true); mostrarBotao(); });
if (aberto() && android) lembrar(true);
mostrarBotao();

const guia = document.getElementById('guia');
const abrir = html => { guia.innerHTML = html; if (!guia.open) guia.showModal ? guia.showModal() : guia.setAttribute('open', ''); };
export const fecharGuia = () => guia.close ? guia.close() : guia.removeAttribute('open');
const passos = p => `<ol>${p.map(x => `<li>${x}</li>`).join('')}</ol>`;
const fechar = t => `<button class="bt2" data-a="fecharGuia">${t}</button>`;
const copiar = '<button class="bt2" data-a="copiarLink">Copiar link</button>';
const COMPARTILHAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';

export function avisarApp() {
  const n = dentroDe(), nav = ios ? 'Safari' : 'Chrome', onde = n === 'outro app' ? 'de outro app' : `do ${n}`;
  const intent = `intent://${location.host}/#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(location.origin + '/')};end`;
  abrir(`<h2 id="guiaTitulo">Abra no ${nav}</h2><p>Você abriu o Verbum por dentro ${onde}. Aqui o login do Google pode ser recusado e não dá para instalar.</p>
${passos(['Toque no menu <strong>•••</strong> ou <strong>⋮</strong> no canto da tela.', ios ? 'Escolha <strong>Abrir no navegador</strong> ou <strong>Abrir no Safari</strong>.' : 'Escolha <strong>Abrir no Chrome</strong> ou <strong>Abrir no navegador</strong>.'])}
<p>Se não achar, copie o link e cole no ${nav}: <strong>${location.host}</strong></p>
<div class="botoes">${android ? `<a class="bt" href="${intent}">Abrir no Chrome</a>` : ''}${copiar}${fechar('Continuar aqui')}</div>`);
}
export async function instalar(semConta) {
  if (dentroDe()) return avisarApp();
  if (convite) {
    const c = convite; convite = null;
    try { await c.prompt(); if ((await c.userChoice).outcome === 'accepted') lembrar(true); } catch (e) { console.error(e); }
    return mostrarBotao();
  }
  if (ios) {
    const safari = !/CriOS|FxiOS|EdgiOS|OPiOS|GSA/.test(ua);
    return abrir(`<h2 id="guiaTitulo">Instalar no iPhone</h2>${passos([...(safari ? [] : [`Abra <strong>${location.host}</strong> no <strong>Safari</strong>.`]),
      `Toque em <strong>Compartilhar</strong> ${COMPARTILHAR}. Se não aparecer, toque antes em <strong>•••</strong>.`, 'Role a lista e toque em <strong>Adicionar à Tela de Início</strong>.', 'Toque em <strong>Adicionar</strong>. O Pantufo aparece junto dos seus apps.'])}
${semConta ? '<p><strong>Entre com sua conta antes.</strong> No iPhone, o app instalado começa vazio, e o progresso salvo só no navegador não vai junto.</p>' : ''}<div class="botoes">${safari ? '' : copiar}${fechar('Entendi')}</div>`);
  }
  abrir(`<h2 id="guiaTitulo">Instalar o Verbum</h2>${passos(['Toque no menu <strong>⋮</strong> do navegador.', 'Escolha <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.', 'Confirme em <strong>Instalar</strong>.'])}<div class="botoes">${fechar('Entendi')}</div>`);
}
export async function copiarLink(b) {
  try { await navigator.clipboard.writeText(location.origin + '/'); b.textContent = 'Link copiado'; } catch { b.textContent = location.host; }
}

/* ---------- funcionar sem internet e atualizar ---------- */
let nova = false, livre = () => false;
// Troca para a versão nova assim que não atrapalhar (nunca no meio de uma leitura).
export const atualizarSePuder = () => { if (nova && livre()) { nova = false; location.reload(); } };
export async function ligarOffline(livros, podeRecarregar) {
  if (!('serviceWorker' in navigator)) return;
  livre = podeRecarregar;
  const sw = navigator.serviceWorker;
  let tinha = !!sw.controller;
  const baixar = () => sw.controller?.postMessage({ baixar: livros });
  sw.addEventListener('controllerchange', () => { if (tinha) { nova = true; atualizarSePuder(); } else tinha = true; baixar(); });
  try {
    const r = await sw.register('/sw.js', { updateViaCache: 'none' });
    baixar();
    const procurar = () => { if (!document.hidden) r.update().catch(() => {}); };
    document.addEventListener('visibilitychange', procurar);
    setInterval(procurar, 36e5);
    addEventListener('online', baixar);
  } catch (e) { console.error(e); }
}
