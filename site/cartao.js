// Desenha a imagem de conquista (1080 x 1350) para compartilhar.
import { ovelha } from './desenhos.js';

const carregar = svg => new Promise((ok, erro) => {
  const i = new Image(); i.onload = () => ok(i); i.onerror = erro;
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
});
const comTamanho = (svg, w, h) => svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `);

function linhas(c, texto, largura) {
  const r = ['']; // quebra o texto em linhas que cabem na largura
  for (const p of texto.split(' ')) { const t = (r.at(-1) + ' ' + p).trim(); if (c.measureText(t).width > largura && r.at(-1)) r.push(p); else r[r.length - 1] = t; }
  return r;
}
export async function desenharCartao({ frase, nome, ofensiva, capitulos }) {
  const tela = document.createElement('canvas'), W = tela.width = 1080, H = tela.height = 1350, c = tela.getContext('2d');
  const fonte = (n, t) => `${n} ${t}px "Baloo 2", system-ui, sans-serif`;
  await Promise.all([document.fonts.load(fonte(800, 90)), document.fonts.load(fonte(700, 40))]).catch(() => {});
  const bicho = await carregar(comTamanho(ovelha('festa'), 560, 560));
  c.fillStyle = '#ffc61a'; c.fillRect(0, 0, W, H);
  for (const [r, cor] of [[430, '#ffd450'], [310, '#ffe07a']]) { c.fillStyle = cor; c.beginPath(); c.arc(W / 2, 900, r, 0, 7); c.fill(); }
  for (const [cor, d] of [['#ff9340', 'M0 1000Q260 880 560 1010T1080 940V1350H0z'], ['#ff5a4d', 'M0 1090Q340 980 640 1080T1080 1030V1350H0z']]) { c.fillStyle = cor; c.fill(new Path2D(d)); }
  c.drawImage(bicho, 260, 610, 560, 560);
  c.fillStyle = '#2d1b4e'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.font = fonte(700, 46); c.fillText(nome, W / 2, 130);
  let t = 112, l;
  do { t -= 8; c.font = fonte(800, t); l = linhas(c, frase, 920); } while (l.length * t * 1.05 > 340 || l.some(x => c.measureText(x).width > 920));
  l.forEach((x, i) => c.fillText(x, W / 2, 180 + t * .85 + i * t * 1.05));
  c.fillStyle = '#c2255c'; c.fillRect(0, 1165, W, H - 1165);
  c.fillStyle = '#fff'; c.font = fonte(800, 64); c.textAlign = 'left'; c.fillText('Verbum', 70, 1280);
  c.textAlign = 'right'; c.font = fonte(700, 38);
  c.fillText(`${ofensiva} ${ofensiva === 1 ? 'dia' : 'dias'} de ofensiva`, W - 70, 1243);
  c.fillText(`${capitulos} ${capitulos === 1 ? 'capítulo lido' : 'capítulos lidos'}`, W - 70, 1296);
  return new Promise((ok, erro) => tela.toBlob(b => b ? ok(b) : erro(Error('imagem')), 'image/png'));
}
