import * as L from './logica.js';
import * as N from './nuvem.js';
import * as W from './pwa.js';
import * as B from './lembretes.js';
import { desenharCartao } from './cartao.js';
import { DESENVOLVEDOR, INSTAGRAM } from './config.js';
import { ovelha, colinas, icones, emblemas, avatar, NOMES_AVATAR } from './desenhos.js';

const app = document.getElementById('app'), CHAVE = 'mana.v1', DONO = 'mana.dono'; // nome antigo do app; trocar apagaria o progresso já salvo
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let S = L.inicial(), livros, porId, nomes, plano = [], tela = 'trilha', P = {}, A = null;
let usuario = null, circulo = null, erroNuvem = false;
let pronto = false, semSessao = false, conectando = null;

/* ---------- dados ---------- */
const guardado = k => { try { return localStorage.getItem(k); } catch { return null; } };
const gravar = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* sem armazenamento: segue em memória */ } };
let espera;
function salvar(ajuste) {
  if (ajuste) S.em = Date.now();
  gravar(CHAVE, JSON.stringify(S));
  if (usuario) { clearTimeout(espera); espera = setTimeout(sincronizar, 1200); }
}
let fila = Promise.resolve(), publicado = '';
const sincronizar = () => fila = fila.then(async () => {
  if (!usuario) return false;
  clearTimeout(espera);
  try {
    const junto = await N.sincronizar(() => S, d => L.normalizar(d, livros)), antes = JSON.stringify(S);
    S = L.acertarDias(L.fundir(junto, S), hoje());
    gravar(CHAVE, JSON.stringify(S)); erroNuvem = false;
    const resumo = JSON.stringify(L.resumoPublico(S, hoje()));
    if (S.inicio && resumo !== publicado) { await N.publicar(JSON.parse(resumo)); publicado = resumo; }
    if (JSON.stringify(S) !== antes) atualizarTela();
    return true;
  } catch (e) { console.error(e); erroNuvem = true; return false; }
});
// Descobre quem está logado e junta o progresso. Sem internet, falha e é tentado de novo depois.
const conectar = () => conectando ||= (async () => {
  try { usuario = await N.iniciar(); semSessao = !usuario; } catch (e) { console.error(e); erroNuvem = true; }
  if (!usuario) { if (S.inicio) atualizarTela(); else if (!app.querySelector('main')) boasVindas(); return; }
  if (guardado(DONO) && guardado(DONO) !== usuario.id) S = L.inicial(); // outra conta usava este navegador
  gravar(DONO, usuario.id);
  const subiu = await sincronizar();
  if (S.inicio) app.querySelector('main') ? atualizarTela() : trilha();
  else if (subiu) { if (BV.i < 1) { BV.i = 1; BV.nome = usuario.nome; boasVindas(); } }
  else app.innerHTML = '<p class="abrindo">Não consegui buscar seu progresso. Verifique a conexão e recarregue a página.</p>';
  B.preparar().then(B.conferir).catch(console.error);
  N.amigos().then(c => { circulo = c; if (tela !== 'trilha') atualizarTela(); }, console.error);
})().finally(() => conectando = null);
// Há uma conta neste aparelho, mas ainda não deu para falar com o servidor.
const contaEsperando = () => N.ligada && !usuario && !semSessao && !!guardado(DONO);
const reconectar = () => { if (!livros || !pronto) return; if (usuario) sincronizar(); else if (contaEsperando()) conectar(); };
// Redesenha só se a pessoa não estiver lendo, digitando ou numa tela cheia.
const naTela = () => !!S.inicio && !A && !P.cap && !!app.querySelector('nav') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
const atualizarTela = () => { if (naTela()) redesenhar(); };
const parado = () => pronto && !conectando && !document.getElementById('guia').open && naTela();
const cache = {};
const pegar = u => fetch(u).then(r => { if (!r.ok) throw Error(u); return r.json(); });
const livro = id => cache[id] ||= pegar(`dados/biblia/${id}.json`).catch(e => { delete cache[id]; throw e; });
const versos = async ({ l, c }) => (await livro(l))[c - 1].map((t, i) => ({ k: `${l}.${c}`, n: i + 1, t })).filter(v => v.t);
const cap = k => { const [l, c] = k.split('.'); return { k, l, c: +c }; };
const ref = v => { const { l, c } = cap(v.k); return `${nomes[l]} ${c}${v.n ? ':' + v.n : ''}`; };
const feito = d => plano[d].every(c => S.lidos[c.k]);
const atual = () => plano.findIndex((_, d) => !feito(d));
const hoje = () => L.dataLocal();
const nLidos = l => l.palavras.filter((_, i) => S.lidos[`${l.id}.${i + 1}`]).length;
const pl = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const saldo = () => L.diamantes(S, livros);
const btGoogle = '<button class="bt2 google" data-a="entrar">' + icones.google + 'Entrar com Google</button>';
const btInstalar = '<button class="bt2 instalar" data-a="instalar">Instalar app</button>';

let relogio;
const avisar = t => { const a = document.getElementById('aviso'); a.textContent = t; clearTimeout(relogio); relogio = setTimeout(() => a.textContent = '', 3500); };
let audio;
function tocar(...notas) {
  if (!S.som) return;
  try {
    audio ||= new AudioContext();
    notas.forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .11;
      o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .26); });
  } catch { /* som é opcional */ }
}
function por(html, foco = true) {
  app.innerHTML = html; scrollTo(0, 0);
  if (foco) { const h = app.querySelector('h1,h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
}
const barra = (p, acao) => `<div class="barra"><button data-a="${acao}" aria-label="${acao === 'voltarBV' ? 'Voltar' : 'Fechar'}">${acao === 'voltarBV' ? icones.voltar : icones.fechar}</button><div class="prog" role="progressbar" aria-label="Progresso" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p)}"><i style="width:${p}%"></i></div></div>`;
const op = (valor, marcado, html, acao) => `<button role="radio" aria-checked="${marcado}" data-a="${acao}" data-v="${esc(valor)}">${html}</button>`;

/* ---------- boas-vindas ---------- */
const BV = { i: 0, nome: '', avatar: '', inicio: 'hoje' };
const avatares = (atual, acao) => `<div class="ops avatares" role="radiogroup" aria-label="Avatar">${Object.entries(NOMES_AVATAR).map(([k, n]) => op(k, atual === k, avatar(k) + n, acao)).join('')}</div>`;
const anoNovo = () => `${new Date().getFullYear() + 1}-01-01`;
function boasVindas() {
  const passos = [
    () => ['centro', `${ovelha('feliz', 'pulo')}<h1>A Bíblia em um ano, um pouquinho por dia</h1><p class="balao"><strong>Oi! Eu sou o Pantufo.</strong> Você lê o trecho do dia, avança na trilha e mantém sua ofensiva.</p>${N.ligada && !usuario ? btGoogle + '<p>Já tem conta? Entre e seu progresso volta.</p>' : ''}${btInstalar}`, N.ligada && !usuario ? 'Continuar sem conta' : 'Começar'],
    () => ['', `<div class="fala">${ovelha()}<h1>Como posso te chamar?</h1></div><input id="nome" autocomplete="given-name" maxlength="30" aria-label="Seu nome" placeholder="Seu nome" value="${esc(BV.nome)}">`, 'Continuar', !BV.nome.trim()],
    () => ['', `<div class="fala">${ovelha()}<h1>Escolha seu avatar</h1></div>${avatares(BV.avatar, 'bvAvatar')}`, 'Continuar', !BV.avatar],
    () => ['', `<div class="fala">${ovelha()}<h1>Quando a gente começa?</h1></div><div class="ops" role="radiogroup" aria-label="Início">${op('hoje', BV.inicio === 'hoje', 'Hoje mesmo<small>São 364 leituras, uma por dia.</small>', 'bvInicio')}${op('ano', BV.inicio === 'ano', `Em 1º de janeiro<small>Acompanha o ano de ${anoNovo().slice(0, 4)}. Dá para adiantar leituras antes.</small>`, 'bvInicio')}</div>`, 'Ir para a trilha'],
  ];
  const [cl, corpo, bt, trava] = passos[BV.i]();
  por(`<main class="cheia sol">${BV.i ? barra(BV.i * 100 / passos.length, 'voltarBV') : '<div></div>'}<div class="meio ${cl}">${corpo}</div><div class="pe"><div><button class="bt" data-a="bvSeguir" ${trava ? 'disabled' : ''}>${bt}</button></div></div></main>`);
  document.getElementById('nome')?.focus();
}

/* ---------- casca e trilha ---------- */
const TELAS = { trilha: 'Trilha', biblia: 'Bíblia', amigos: 'Amigos', loja: 'Loja', perfil: 'Perfil' };
const casca = html => por(`<div class="casca"><nav aria-label="Principal"><div class="marca">Verbum</div>${Object.entries(TELAS).map(([k, n]) => `<button data-a="ir" data-v="${k}" ${tela === k ? 'aria-current="page"' : ''}>${icones[k]}${n}</button>`).join('')}</nav><main>${html}</main></div>`, false);

function trilha() {
  const a = atual(), fim = a < 0, dia = fim ? null : plano[a], seq = L.ofensiva(S, hoje());
  const leuHoje = S.leu[hoje()] === 1, corrido = L.diferenca(S.inicio, hoje());
  const devia = Math.min(L.DIAS, Math.max(0, corrido + (leuHoje ? 1 : 0))), feitos = plano.filter((_, d) => feito(d)).length, dif = feitos - devia;
  const ritmo = fim ? '' : corrido < 0 ? `Seu plano começa em ${pl(-corrido, 'dia', 'dias')}. Pode adiantar se quiser.` : dif < 0 ? `Você está ${pl(-dif, 'leitura', 'leituras')} atrás do calendário.` : dif > 0 ? `Você está ${pl(dif, 'leitura adiantada', 'leituras adiantadas')}.` : 'Você está em dia com o calendário.';
  const x = [0, 48, 72, 48, 0, -48, -72, -48];
  let secoes = '';
  for (let d = 0; d < plano.length;) {
    const l = porId[plano[d][0].l], ini = d;
    while (d < plano.length && plano[d][0].l === l.id) d++;
    const dias = plano.slice(ini, d), prontos = dias.filter((_, i) => feito(ini + i)).length;
    secoes += `<details class="livro" style="--c:var(--${l.secao})" ${prontos === dias.length ? '' : 'open'}><summary><div><div><h2>${l.nome}</h2><p>${prontos === dias.length ? 'Livro concluído. Toque para rever.' : `${prontos} de ${pl(dias.length, 'leitura', 'leituras')}`}</p></div>${emblemas[l.secao]}</div></summary><div class="nos">${dias.map((cs, i) => {
      const n = ini + i, ok = feito(n), at = n === a, r = L.resumo(cs, nomes), dx = x[i % x.length];
      return `<div class="no ${ok ? 'ok' : at ? 'atual' : ''} ${dx > 0 ? 'esq' : ''}" style="--x:${dx}px"><button data-a="dia" data-v="${n}" aria-label="Dia ${n + 1}: ${r}${ok ? ', concluído' : at ? ', leitura atual' : ', bloqueado'}">${ok ? icones.visto : n + 1}</button><small>${r}</small>${at ? ovelha() : ''}</div>`; }).join('')}</div></details>`;
  }
  casca(`<div class="topo">${colinas}<div class="in"><div class="placar"><span>${icones.chama}${pl(seq, 'dia', 'dias')} de ofensiva</span><button data-a="ir" data-v="loja" aria-label="Loja: ${pl(saldo(), 'diamante', 'diamantes')}, ${pl(L.bloqueios(S), 'bloqueio', 'bloqueios')}">${icones.diamante}${saldo()}${icones.bloqueio}${L.bloqueios(S)}</button></div>
${fim ? `<h1>Você terminou, ${esc(S.nome)}!</h1><p>Todas as leituras concluídas. A Bíblia inteira, de capa a capa.</p>` : `<p>${leuHoje ? `Leitura de hoje feita, ${esc(S.nome)}. A próxima é:` : `Olá, ${esc(S.nome)}. Sua leitura de hoje:`}</p><h1>${L.resumo(dia, nomes)}</h1><p>Dia ${a + 1} de ${L.DIAS}, cerca de ${L.minutos(dia)} min</p><div class="acoes"><button class="bt" data-a="dia" data-v="${a}">${dia.some(c => S.lidos[c.k]) ? 'Continuar leitura' : 'Ler agora'}</button>${btInstalar}</div>`}</div>${ovelha(fim || leuHoje ? 'festa' : 'le')}</div>
${ritmo && `<div class="ritmo"><div><p>${ritmo}</p>${dif < 0 && corrido >= 0 ? '<button data-a="reajustar">Reajustar o calendário</button>' : ''}</div></div>`}${!fim && usuario && B.convidar() ? `<div class="convite"><div>${ovelha()}<div><h2>Ativar notificações?</h2><p>O Pantufo avisa na barra de notificações, às ${B.hora()}h, só nos dias em que você ainda não tiver lido.</p><div class="botoes"><button class="bt2" data-a="ligarLembrete">Ativar</button><button class="bt2" data-a="recusarLembrete">Agora não</button></div></div></div></div>` : ''}${secoes}`);
}

/* ---------- lição ---------- */
async function abrirDia(d) {
  const a = atual();
  if (a >= 0 && d > a) return avisar('Termine a leitura atual para liberar esta.');
  const caps = plano[d], refazer = feito(d);
  A = { caps, refazer, ganhos: 0, i: refazer ? 0 : caps.findIndex(c => !S.lidos[c.k]) };
  lerCap();
}
async function comErro(f) { try { await f(); } catch (e) { console.error(e); avisar('Não consegui carregar o texto. Verifique a conexão e tente de novo.'); if (!app.querySelector('nav')) ir(tela); } }
const marcado = k => !!S.guardados[k] && !S.guardados[k].fora;
const textoHtml = vs => `<div class="texto" style="font-size:${S.fonte}px">${vs.map(v => `<p role="button" tabindex="0" aria-pressed="${marcado(v.k + ':' + v.n)}" data-a="guardar" data-v="${v.k}:${v.n}"><sup>${v.n}</sup><span>${esc(v.t)}</span><i data-fim="${v.k}:${v.n}"></i></p>`).join('')}</div>`;
const ferramentas = '<div class="fala ferramentas"><p class="fraco">Toque em um versículo para guardar.</p><div class="fonte"><button class="bt2" data-a="fonte" data-v="-2" aria-label="Diminuir letra">A−</button><button class="bt2" data-a="fonte" data-v="2" aria-label="Aumentar letra">A+</button></div></div>';
const lerCap = () => comErro(async () => {
  const a = A, c = a.caps[a.i], vs = await versos(c);
  if (A !== a) return;
  por(`<main class="cheia">${barra(A.i * 100 / A.caps.length, 'sair')}<div class="meio"><h1>${nomes[c.l]} ${c.c}</h1>${ferramentas}${textoHtml(vs)}</div><div class="pe"><div><p class="fraco"><span id="falta"></span> Capítulo ${A.i + 1} de ${A.caps.length}</p><button class="bt" id="passar" data-a="li" data-v="${c.k}">${A.i + 1 < A.caps.length ? 'Próximo capítulo' : 'Concluir leitura'}</button></div></div></main>`);
  vigiar(c.k);
});
// Só libera o botão quando todos os versículos ficaram um instante na tela (rolar correndo até o fim não vale).
const PERMANENCIA = 400;
const vistos = {};
let vigia;
function vigiar(k) {
  vigia?.disconnect();
  const bt = document.getElementById('passar'), falta = document.getElementById('falta');
  if (!bt || S.lidos[k]) return;
  const fins = [...app.querySelectorAll('[data-fim]')], v = vistos[k] ||= new Set(), tempos = new Map();
  const conta = () => {
    const resta = fins.filter(f => !v.has(f.dataset.fim)), pct = Math.floor(100 - resta.length * 100 / fins.length);
    bt.disabled = resta.length > 0;
    const pulou = resta.length && v.has(fins.at(-1).dataset.fim);
    falta.innerHTML = !resta.length ? 'Capítulo lido.' : pulou ? `Você pulou ${pl(resta.length, 'versículo', 'versículos')}. <button class="link" data-a="voltarTrecho" data-v="${resta[0].dataset.fim}">Voltar ao trecho</button>` : `Leia até o fim para liberar (${pct}%).`;
    if (!resta.length) vigia.disconnect();
  };
  vigia = new IntersectionObserver(es => { for (const { target: f, isIntersecting } of es) {
    clearTimeout(tempos.get(f));
    if (isIntersecting && !v.has(f.dataset.fim)) tempos.set(f, setTimeout(() => { if (f.isConnected) { v.add(f.dataset.fim); conta(); } }, PERMANENCIA));
  } }, { rootMargin: '0px 0px -90px 0px' });
  fins.forEach(f => vigia.observe(f)); conta();
}
const lidoInteiro = () => !document.getElementById('passar')?.disabled;

// Marca o capítulo e devolve as conquistas novas e os diamantes ganhos.
function marcarLido(k) {
  const tinha = new Set(L.conquistas(S, livros).filter(c => c.tem).map(c => c.id)), antes = saldo();
  S = L.lerCapitulo(S, k, hoje()); salvar(); B.leu(hoje()).catch(console.error);
  return { novas: L.conquistas(S, livros).filter(c => c.tem && !tinha.has(c.id)).map(c => ({ ...c, nova: true })), ganhos: saldo() - antes };
}
function concluir() {
  const { caps, ganhos, refazer } = A, seq = L.ofensiva(S, hoje());
  tocar(523, 659, 784, 1047);
  por(`<main class="cheia sol"><div></div><div class="meio centro">${ovelha('festa', 'pulo')}<h1>Leitura concluída!</h1><p>${L.resumo(caps, nomes)}</p><div class="trio"><div><b>${refazer ? saldo() : '+' + ganhos}</b>diamantes</div><div><b>${seq}</b>${seq === 1 ? 'dia' : 'dias'} de ofensiva</div><div><b>${plano.filter((_, d) => feito(d)).length}</b>de ${L.DIAS} leituras</div></div></div><div class="pe"><div><button class="bt2" data-a="cartaoLeitura">Compartilhar</button><button class="bt" data-a="ir" data-v="trilha">Continuar</button></div></div></main>`);
}

/* ---------- conquistas e compartilhamento ---------- */
let C = null; // { lista, depois, arquivo, url }
function celebrar(lista, depois) { if (!lista.length) return depois(); C = { lista: [...lista], depois }; tocar(523, 659, 784, 1047); proximaConquista(); }
async function proximaConquista() {
  if (C.url) URL.revokeObjectURL(C.url);
  const item = C.lista.shift(); C.arquivo = C.url = null;
  if (!item) { const f = C.depois; C = null; return f(); }
  const meu = C;
  C.item = item;
  por(`<main class="cheia sol"><div></div><div class="meio centro"><h1>${item.nova ? 'Nova conquista!' : item.id ? 'Conquista' : 'Sua imagem'}</h1><div class="cartao" id="cartao"><p>Preparando a imagem…</p></div>${item.nova ? `<p>${esc(item.nome)}: mais ${L.DIAMANTES.conquista} diamantes.</p>` : ''}<p id="dica"></p></div><div class="pe"><div><button class="bt2" data-a="compartilhar" id="comp" disabled>Compartilhar</button><button class="bt" data-a="fecharCartao">Continuar</button></div></div></main>`);
  try {
    const b = await desenharCartao({ frase: item.frase, nome: S.nome, ofensiva: L.ofensiva(S, hoje()), capitulos: Object.keys(S.lidos).length });
    if (C !== meu || C.item !== item) return;
    C.arquivo = new File([b], 'conquista-verbum.png', { type: 'image/png' }); C.url = URL.createObjectURL(b);
    document.getElementById('cartao').innerHTML = `<img src="${C.url}" width="1080" height="1350" alt="${esc(`${S.nome}: ${item.frase}`)}">`;
    document.getElementById('comp').disabled = false;
  } catch (e) { console.error(e); if (C === meu) document.getElementById('cartao').innerHTML = `<h2>${esc(item.frase)}</h2>`; }
}

/* ---------- bíblia ---------- */
function biblia() {
  if (P.cap) return comErro(async () => {
    const p = P, c = cap(P.cap), l = porId[c.l], vs = await versos(c);
    if (P !== p) return;
    casca(`<div class="pag"><div class="botoes"><button class="bt2" data-a="livro" data-v="${c.l}">Capítulos de ${l.nome}</button></div><h1>${l.nome} ${c.c}</h1>${ferramentas}${textoHtml(vs)}<div class="botoes">${S.lidos[c.k] ? '<button class="bt" disabled>Já lido</button>' : `<button class="bt" id="passar" data-a="marcarLido" data-v="${c.k}">Marcar como lido</button>`}${c.c > 1 ? `<button class="bt2" data-a="cap" data-v="${c.l}.${c.c - 1}">Anterior</button>` : ''}${c.c < l.palavras.length ? `<button class="bt2" data-a="cap" data-v="${c.l}.${c.c + 1}">Próximo</button>` : ''}</div><p class="fraco" id="falta"></p></div>`);
    vigiar(c.k);
  });
  if (P.livro) {
    const l = porId[P.livro];
    return casca(`<div class="pag" style="--c:var(--${l.secao})"><div class="botoes"><button class="bt2" data-a="ir" data-v="biblia">Todos os livros</button></div><div><h1>${l.nome}</h1><p class="fraco">${nLidos(l)} de ${pl(l.palavras.length, 'capítulo lido', 'capítulos lidos')}</p></div><div class="caps">${l.palavras.map((_, i) => `<button data-a="cap" data-v="${l.id}.${i + 1}" class="${S.lidos[`${l.id}.${i + 1}`] ? 'ok' : ''}" aria-label="Capítulo ${i + 1}">${i + 1}</button>`).join('')}</div></div>`);
  }
  casca(`<div class="pag"><div><h1>Bíblia</h1><p class="fraco">${Object.keys(S.lidos).length} de 1189 capítulos lidos. A cor clara avança conforme você lê.</p></div>${Object.entries(L.PARTES).map(([s, [n]]) => `<section style="--c:var(--${s})"><h2>${n}</h2><div class="livros">${livros.filter(l => l.secao === s).map(l => `<button data-a="livro" data-v="${l.id}" style="--p:${nLidos(l) * 100 / l.palavras.length}%">${l.nome}<small>${nLidos(l)}/${l.palavras.length}</small></button>`).join('')}</div></section>`).join('')}</div>`);
}

/* ---------- loja ---------- */
function loja() {
  const b = L.bloqueios(S), d = saldo(), cheio = b >= L.MAX_BLOQUEIOS, preco = L.DIAMANTES.bloqueio;
  casca(`<div class="pag"><div class="fala">${ovelha()}<div><h1>Loja</h1><p class="saldo">${icones.diamante}<b>${d}</b> ${d === 1 ? 'diamante' : 'diamantes'}</p></div></div>
<section class="item">${icones.bloqueio}<div><h2>Bloqueio de ofensiva</h2><p>Se você passar um dia sem ler, ele é usado sozinho e sua ofensiva continua. Cada dia parado gasta um.</p><p><strong>Você tem ${b} de ${L.MAX_BLOQUEIOS}.</strong></p><button class="bt" data-a="comprar" ${cheio || d < preco ? 'disabled' : ''}>${cheio ? 'Você já tem o máximo' : `Comprar por ${preco} diamantes`}</button>${!cheio && d < preco ? `<p class="fraco">Faltam ${pl(preco - d, 'diamante', 'diamantes')}.</p>` : ''}</div></section>
<section><h2>Como ganhar diamantes</h2><p>Capítulo lido: <strong>${L.DIAMANTES.capitulo} diamantes</strong></p><p>Conquista nova: <strong>${L.DIAMANTES.conquista} diamantes</strong></p></section></div>`);
}

/* ---------- amigos ---------- */
const convite = (texto, entrar = N.ligada) => `<div class="pag centro vazia">${ovelha()}<h1>Leia junto com os amigos</h1><p>${texto}</p>${entrar ? btGoogle : ''}</div>`;
function amigos() {
  if (!N.ligada) return casca(convite('Você vai ganhar uma TAG só sua, como #482913, e acompanhar a ofensiva de quem adicionar. Isso abre assim que o login com Google for ligado neste app.'));
  if (contaEsperando()) return casca(convite('Sem conexão agora. Seus amigos aparecem quando a internet voltar.', false));
  if (!usuario) return casca(convite('Entre com sua conta para ganhar uma TAG só sua, como #482913, adicionar amigos e acompanhar a ofensiva deles.'));
  const c = circulo, h = hoje(), viva = a => a.vale_ate && a.vale_ate >= h ? a.ofensiva : 0;
  casca(`<div class="pag"><div class="fala">${ovelha('festa')}<div><h1>Amigos</h1>${c?.tag ? `<p>Sua TAG é <strong class="tag">${L.tag(c.tag)}</strong></p>` : ''}</div>${c?.tag ? '<button class="bt2" data-a="copiarTag">Copiar</button>' : ''}</div>
<section><h2>Adicionar pela TAG</h2><div class="adicionar"><input id="tag" inputmode="numeric" autocomplete="off" maxlength="12" aria-label="TAG do amigo" placeholder="#482913" value="${esc(P.tag || '')}"><button class="bt" data-a="pedir">Adicionar</button></div></section>
${!c ? `<p class="fraco">${P.erro ? 'Não consegui carregar seus amigos. <button class="link" data-a="recarregar">Tentar de novo</button>' : 'Carregando…'}</p>` : `
${c.recebidos.length ? `<section><h2>Pedidos para você</h2>${c.recebidos.map(a => `<div class="guard">${avatar(a.avatar)}<p><strong>${esc(a.nome || 'Sem nome')}</strong> <span class="fraco">${L.tag(a.tag)}</span></p><div class="botoes"><button class="bt2" data-a="aceitar" data-v="${a.laco}">Aceitar</button><button class="bt2" data-a="desfazer" data-v="${a.laco}">Recusar</button></div></div>`).join('')}</section>` : ''}
<section><h2>Ofensivas</h2>${c.lista.length ? [...c.lista, { eu: 1, tag: c.tag, ...L.resumoPublico(S, h) }].sort((a, b) => viva(b) - viva(a) || b.capitulos - a.capitulos).map(a => `<div class="amigo ${a.eu ? 'eu' : ''}">${avatar(a.avatar)}<span class="of">${icones.chama}<b>${viva(a)}</b></span><p><strong>${esc(a.nome || 'Sem nome')}</strong> <span class="fraco">${L.tag(a.tag)}</span><br><span class="fraco">${a.ultimo_dia === h ? 'Já leu hoje' : 'Ainda não leu hoje'}, ${pl(a.capitulos, 'capítulo', 'capítulos')}</span></p>${a.eu ? '' : P.remover == a.laco ? `<button class="bt2" data-a="remover" data-v="${a.laco}">Remover?</button>` : `<button class="xis" data-a="remover" data-v="${a.laco}" aria-label="Remover ${esc(a.nome)}">${icones.fechar}</button>`}</div>`).join('') : '<p class="fraco">Passe sua TAG para alguém ou adicione a TAG de um amigo para comparar as ofensivas.</p>'}</section>
${c.enviados.length ? `<section><h2>Pedidos enviados</h2>${c.enviados.map(a => `<div class="guard"><p><strong>${L.tag(a.tag)}</strong> <span class="fraco">aguardando resposta</span></p><button class="bt2" data-a="desfazer" data-v="${a.laco}">Cancelar</button></div>`).join('')}</section>` : ''}`}</div>`);
}
async function carregarAmigos() {
  if (!usuario) return;
  try { circulo = await N.amigos(); P.erro = false; } catch (e) { console.error(e); if (circulo) return; P.erro = true; }
  if (tela === 'amigos') { const i = document.getElementById('tag'), foco = document.activeElement === i; if (i) P.tag = i.value; redesenhar(); if (foco) document.getElementById('tag').focus(); }
}

/* ---------- perfil ---------- */
function perfil() {
  const h = hoje(), [a, m] = h.split('-').map(Number), prim = new Date(a, m - 1, 1).getDay(), dias = new Date(a, m, 0).getDate();
  const g = Object.entries(S.guardados).filter(([, v]) => !v.fora), cs = L.conquistas(S, livros), gerais = cs.filter(c => !c.livro), dosLivros = cs.filter(c => c.livro && c.tem);
  casca(`<div class="pag"><div class="fala">${avatar(S.avatar)}<div><h1>${esc(S.nome)} ${circulo?.tag ? `<span class="tag">${L.tag(circulo.tag)}</span>` : ''}</h1><p>Bíblia em um ano, desde ${S.inicio.split('-').reverse().join('/')}</p></div></div>
<div class="trio"><div><b>${L.ofensiva(S, h)}</b>ofensiva</div><div><b>${L.melhorOfensiva(S)}</b>maior ofensiva</div><div><b>${saldo()}</b>diamantes</div></div>
<section><h2>Conta</h2>${usuario ? `<p>${esc(usuario.email)}</p><p class="fraco">${erroNuvem ? 'Sem conexão com a nuvem agora. O progresso está salvo aqui e sobe quando a conexão voltar.' : 'Seu progresso fica salvo na conta. Entre com ela em qualquer aparelho.'}</p><div class="botoes"><button class="bt2" data-a="sairConta">Sair da conta</button><button class="bt2" data-a="apagarConta">${P.apagar ? 'Toque de novo para apagar a conta e todo o progresso' : 'Apagar conta'}</button></div>`
    : contaEsperando() ? '<p class="fraco">Sem conexão agora. Seu progresso está salvo aqui e sobe para a conta quando a internet voltar.</p>'
    : `<p class="fraco">Seu progresso está salvo só neste navegador. ${N.ligada ? 'Entre para guardar na sua conta e continuar em outros aparelhos.' : 'O login com Google ainda não foi ligado neste app.'}</p><div class="botoes">${N.ligada ? btGoogle : ''}<button class="bt2" data-a="apagar">${P.apagar ? 'Toque de novo para apagar tudo' : 'Apagar progresso'}</button></div>`}</section>
<section><h2>${new Date(a, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h2><p class="fraco">Laranja: você leu. Azul: um bloqueio segurou a ofensiva.</p><div class="mes">${'DSTQQSS'.split('').map(d => `<b class="fraco">${d}</b>`).join('')}${'<i></i>'.repeat(prim)}${Array.from({ length: dias }, (_, i) => { const d = `${h.slice(0, 8)}${String(i + 1).padStart(2, '0')}`, v = S.leu[d]; return `<span class="${v ? 'l' + v : ''} ${d === h ? 'h' : ''}" ${v < 3 ? `title="${v === 1 ? 'Leu' : 'Bloqueio usado'}"` : ''}>${i + 1}</span>`; }).join('')}</div></section>
<section><h2>Conquistas</h2><p class="fraco">Toque em uma conquista ganha para compartilhar.</p><div class="medalhas">${gerais.map(c => `<button class="${c.tem ? 'tem' : ''}" ${c.tem ? '' : 'disabled'} data-a="verConquista" data-v="${c.id}">${icones.medalha}<span><strong>${c.nome}</strong><small>${c.desc}</small></span></button>`).join('')}</div>
<h3>Livros terminados: ${dosLivros.length} de 66</h3><div class="botoes">${dosLivros.map(c => `<button class="bt2" data-a="verConquista" data-v="${c.id}">${c.nome}</button>`).join('')}</div></section>
<section><h2>Versículos guardados</h2>${g.length ? g.map(([k, v]) => `<div class="guard"><p>${esc(v.t)}<br><strong>${ref({ k: k.split(':')[0], n: k.split(':')[1] })}</strong></p><button class="bt2" data-a="soltar" data-v="${k}">Remover</button></div>`).join('') : '<p class="fraco">Toque em um versículo durante a leitura para guardar aqui.</p>'}</section>
<section><h2>Avatar</h2>${avatares(S.avatar, 'trocarAvatar')}</section>
<section class="instalar"><h2>App no celular</h2><p class="fraco">Com o Verbum instalado, a leitura abre direto da tela inicial, mesmo sem internet.</p>${btInstalar}</section>
${N.ligada ? `<section><h2>Notificações do Pantufo</h2><p class="fraco">Ele avisa na barra de notificações deste aparelho, uma vez por dia, só se você ainda não tiver lido.</p>${lembrete()}</section>` : ''}
<section><h2>Ajustes</h2><button class="bt2" data-a="som" aria-pressed="${S.som}">Som: ${S.som ? 'ligado' : 'desligado'}</button></section>
<section><h2>Créditos</h2>${DESENVOLVEDOR ? `<p>Desenvolvido por <strong>${esc(DESENVOLVEDOR)}</strong>${INSTAGRAM ? ` <a href="https://www.instagram.com/${encodeURIComponent(INSTAGRAM)}/" target="_blank" rel="noopener">@${esc(INSTAGRAM)}</a>` : ''}</p>` : ''}<p class="fraco">Texto bíblico: Bíblia Livre, © 2018 Diego Santos, Mario Sérgio e Marco Teles, licença <a href="https://creativecommons.org/licenses/by/3.0/br/">CC BY 3.0 BR</a>, com ajustes de espaçamento. Cronograma: Plano Capa-a-Capa, de VoltemosAoEvangelho.com.</p><p><a href="/privacidade">Política de Privacidade</a></p></section></div>`);
}

// Lembrete diário, no Perfil. A hora muda na lista; quem decide se avisa é o servidor.
function lembrete() {
  const s = N.ligada && !usuario ? 'conta' : B.situacao();
  const horas = `<label class="hora">Hora <select id="hora">${Array.from({ length: 18 }, (_, i) => i + 5).map(h => `<option value="${h}" ${h === B.hora() ? 'selected' : ''}>${h}h</option>`).join('')}</select></label>`;
  return { conta: '<p>Entre com sua conta para ligar. É por ela que o Pantufo sabe se você já leu.</p>',
    instalar: '<p>No iPhone, instale o app na tela inicial, abra por lá e ative as notificações aqui.</p>',
    sem: '<p>Este navegador não recebe avisos. No iPhone, é preciso ter o iOS 16.4 ou mais novo.</p>',
    negado: '<p>As notificações do Verbum estão bloqueadas neste aparelho. Libere nos ajustes do celular ou do navegador e volte aqui.</p>',
    ligado: `<div class="botoes">${horas}<button class="bt2" data-a="desligarLembrete">Desativar</button></div>`,
    desligado: `<div class="botoes">${horas}<button class="bt2" data-a="ligarLembrete">Ativar notificações</button></div>` }[s];
}

/* ---------- ações ---------- */
const desenhar = () => ({ trilha, biblia, amigos, loja, perfil })[tela]();
function ir(t) { tela = t; P = {}; A = null; vigia?.disconnect(); desenhar(); scrollTo(0, 0); W.atualizarSePuder(); if (t === 'amigos') carregarAmigos(); }
const redesenhar = () => { const y = scrollY; desenhar(); scrollTo(0, y); };
const RESPOSTAS = { enviado: 'Pedido enviado. Agora é só esperar o aceite.', aceito: 'Vocês agora são amigos!', nao_existe: 'Não encontrei essa TAG.', voce: 'Essa TAG é a sua.', ja_amigos: 'Vocês já são amigos.', ja_enviado: 'Você já enviou um pedido para essa TAG.', muitos: 'Você tem muitos pedidos sem resposta. Cancele algum antes.' };
const naNuvem = async f => { try { await f(); } catch (e) { console.error(e); avisar('Não deu certo. Verifique a conexão e tente de novo.'); } };
const recomecar = () => { S = L.inicial(); usuario = circulo = null; semSessao = true; publicado = ''; gravar(CHAVE, null); gravar(DONO, null); tela = 'trilha'; P = {}; Object.assign(BV, { i: 0, nome: '', avatar: '' }); boasVindas(); };
const acoes = {
  bvSeguir() {
    if (BV.i < 3) { BV.i++; return boasVindas(); }
    S.nome = BV.nome.trim(); S.avatar = BV.avatar; S.inicio = BV.inicio === 'hoje' ? hoje() : anoNovo();
    salvar(1); ir('trilha');
  },
  voltarBV() { BV.i--; boasVindas(); },
  bvAvatar(v) { BV.avatar = v; boasVindas(); },
  bvInicio(v) { BV.inicio = v; boasVindas(); },
  ir, dia: v => abrirDia(+v), sair: () => ir(tela),
  li(k) {
    if (!lidoInteiro() || k !== A?.caps[A.i]?.k) return; // toque duplo não pode valer para o capítulo seguinte
    const r = S.lidos[k] ? { novas: [], ganhos: 0 } : marcarLido(k), a = A;
    a.ganhos += r.ganhos;
    const seguir = () => { A = a; if (a.i + 1 >= a.caps.length) return concluir(); a.i++; lerCap(); };
    if (r.ganhos && !r.novas.length && a.i + 1 < a.caps.length) avisar(`Mais ${pl(r.ganhos, 'diamante', 'diamantes')}!`);
    celebrar(r.novas, seguir);
  },
  voltarTrecho(v) { app.querySelector(`[data-fim="${v}"]`).closest('p').scrollIntoView({ block: 'center' }); },
  marcarLido(v) { if (!lidoInteiro() || S.lidos[v]) return; const r = marcarLido(v); tocar(523, 784); avisar(`Mais ${pl(r.ganhos, 'diamante', 'diamantes')}!`); const p = P; celebrar(r.novas, () => { P = p; desenhar(); }); },
  cartaoLeitura() { const caps = A.caps; celebrar([{ frase: `Hoje eu li ${L.resumo(caps, nomes)}` }], () => ir('trilha')); },
  verConquista(v) { celebrar([L.conquistas(S, livros).find(c => c.id === v)], () => ir('perfil')); },
  fecharCartao: () => proximaConquista(),
  async compartilhar() {
    const { arquivo, url } = C;
    if (navigator.canShare?.({ files: [arquivo] })) { try { return await navigator.share({ files: [arquivo] }); } catch (e) { if (e.name === 'AbortError') return; } }
    if (self === top) { const a = document.createElement('a'); a.href = url; a.download = arquivo.name; a.click(); return avisar('Imagem salva. Agora é só postar.'); }
    document.getElementById('dica').textContent = 'Segure a imagem (ou clique com o botão direito) para salvar e compartilhar.';
  },
  comprar() {
    const n = L.comprarBloqueio(S, livros, hoje(), `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
    if (!n) return redesenhar();
    S = n; salvar(); tocar(523, 784); redesenhar(); avisar('Bloqueio comprado. Sua ofensiva está protegida.');
  },
  guardar(v, el) {
    S.guardados[v] = { t: el.querySelector('span').textContent, em: Date.now(), fora: marcado(v) };
    el.setAttribute('aria-pressed', marcado(v)); salvar(); avisar(marcado(v) ? 'Versículo guardado no Perfil.' : 'Versículo removido.');
  },
  soltar(v) { S.guardados[v] = { ...S.guardados[v], em: Date.now(), fora: true }; salvar(); redesenhar(); },
  fonte(v) { S.fonte = Math.min(27, Math.max(15, S.fonte + +v)); salvar(1); app.querySelector('.texto').style.fontSize = S.fonte + 'px'; },
  reajustar() { S.inicio = L.somarDias(hoje(), -plano.filter((_, d) => feito(d)).length); salvar(1); redesenhar(); avisar('Calendário reajustado. Você está em dia.'); },
  livro(v) { P = { livro: v }; desenhar(); scrollTo(0, 0); }, cap(v) { P = { cap: v }; desenhar(); },
  trocarAvatar(v) { S.avatar = v; salvar(1); redesenhar(); },
  som() { S.som = !S.som; salvar(1); redesenhar(); },
  entrar: () => W.dentroDe() ? W.avisarApp() : naNuvem(N.entrar),
  instalar: () => W.instalar(N.ligada && !usuario && !contaEsperando()),
  fecharGuia: W.fecharGuia,
  copiarLink: (_, b) => W.copiarLink(b),
  ligarLembrete: () => naNuvem(async () => {
    const h = +document.getElementById('hora')?.value || B.hora();
    avisar(await B.ligar(h) ? `Notificações ativadas. O Pantufo avisa às ${h}h se você ainda não tiver lido.` : 'Sem a permissão, o Pantufo não consegue avisar.');
    atualizarTela();
  }),
  desligarLembrete: () => naNuvem(async () => { await B.desligar(); avisar('Notificações desativadas.'); atualizarTela(); }),
  recusarLembrete() { B.recusar(); redesenhar(); avisar('Tudo bem. Se mudar de ideia, está no Perfil.'); },
  sairConta: () => naNuvem(async () => {
    if (!await sincronizar()) return avisar('Sem conexão: saia depois, para não perder o que ainda não subiu.');
    await B.desligar(); await N.sair(); recomecar();
  }),
  apagarConta() { if (!P.apagar) { P.apagar = 1; return redesenhar(); } naNuvem(async () => { clearTimeout(espera); await fila; await B.desligar(); await N.apagarConta(); recomecar(); avisar('Conta apagada.'); }); },
  apagar() { if (!P.apagar) { P.apagar = 1; return redesenhar(); } recomecar(); },
  async copiarTag() { try { await navigator.clipboard.writeText(L.tag(circulo.tag)); avisar('TAG copiada.'); } catch { avisar(`Sua TAG é ${L.tag(circulo.tag)}.`); } },
  pedir: () => naNuvem(async () => {
    const i = document.getElementById('tag'), n = /^#?0*([1-9]\d{0,9})$/.exec(i.value.trim())?.[1];
    if (!n) return avisar('Digite uma TAG como #482913.');
    const r = await N.pedir(+n); avisar(RESPOSTAS[r]);
    if (r === 'enviado' || r === 'aceito') { i.value = ''; await carregarAmigos(); }
  }),
  aceitar: v => naNuvem(async () => { await N.aceitar(+v); await carregarAmigos(); }),
  desfazer: v => naNuvem(async () => { await N.desfazer(+v); P.remover = 0; await carregarAmigos(); }),
  remover(v) { if (P.remover != v) { P.remover = v; return redesenhar(); } acoes.desfazer(v); },
  recarregar: carregarAmigos,
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) acoes[b.dataset.a](b.dataset.v, b); });
app.addEventListener('input', e => { if (e.target.id === 'nome') { BV.nome = e.target.value; app.querySelector('.bt').disabled = !BV.nome.trim(); } });
app.addEventListener('change', e => { if (e.target.id === 'hora') { e.target.blur(); if (B.situacao() === 'ligado') acoes.ligarLembrete(); } });
app.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'tag') acoes.pedir();
  if (e.key === 'Enter' && e.target.id === 'nome' && BV.nome.trim()) acoes.bvSeguir();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('p[role=button]')) { e.preventDefault(); e.target.click(); }
});

try {
  livros = await pegar('dados/livros.json');
  porId = Object.fromEntries(livros.map(l => [l.id, l])); nomes = Object.fromEntries(livros.map(l => [l.id, l.nome]));
  plano = L.montarPlano(livros);
  try { S = L.normalizar(JSON.parse(guardado(CHAVE)), livros); } catch { /* começa do zero */ }
  S = L.acertarDias(S, hoje()); gravar(CHAVE, JSON.stringify(S));
  if (S.inicio) trilha(); else if (!N.ligada) boasVindas();
  if (W.dentroDe()) W.avisarApp();
  W.ligarOffline(livros.map(l => l.id), parado);
  if (N.ligada) await conectar();
  pronto = true; W.atualizarSePuder();
} catch (e) { console.error(e); app.innerHTML = '<p class="abrindo">Não consegui carregar o aplicativo. Recarregue a página.</p>'; }

// Ao voltar para o app: vira o dia e busca o que mudou em outro aparelho.
document.addEventListener('visibilitychange', () => {
  if (!livros) return;
  if (document.hidden) { if (usuario) sincronizar(); return; }
  if (S.inicio) { S = L.acertarDias(S, hoje()); atualizarTela(); }
  reconectar();
});
addEventListener('online', reconectar);
