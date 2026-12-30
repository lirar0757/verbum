// Rode antes de publicar: node ferramentas/versao.mjs
// Calcula a versão do app e grava em site/sw.js. Sem uma versão nova, quem já instalou continua vendo a antiga.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const SITE = new URL('../site/', import.meta.url), ler = f => readFileSync(new URL(f, SITE));
const FORA = f => f.startsWith('dados/biblia/') || /^(sw\.js|_headers|privacidade\.html|vendor\/.*LICENSE)$/.test(f);
let sw = ler('sw.js').toString();

const arquivos = readdirSync(SITE, { recursive: true, withFileTypes: true }).filter(e => e.isFile())
  .map(e => `${e.parentPath}/${e.name}`.replaceAll('\\', '/').split('/site/').pop().replace(/^\/+/, '')).filter(f => !FORA(f));
const novos = arquivos.map(f => f === 'index.html' ? '/' : '/' + f).sort();
const atuais = JSON.parse(sw.match(/const CASCA = (\[.*?\]);/)[1]);
if (JSON.stringify([...atuais].sort()) !== JSON.stringify(novos)) sw = sw.replace(/const CASCA = \[.*?\];/, () => `const CASCA = ${JSON.stringify(novos)};`);

const h = createHash('sha256');
for (const f of novos) h.update(ler(f === '/' ? 'index.html' : f.slice(1)));
h.update(sw.split('CASCA =')[1].slice(sw.split('CASCA =')[1].indexOf('\n') + 1));
const antes = sw.match(/const VERSAO = "(\w+)"/)[1], versao = h.digest('hex').slice(0, 12);
sw = sw.replace(/const VERSAO = "\w+"/, `const VERSAO = "${versao}"`);
if (sw !== ler('sw.js').toString()) writeFileSync(new URL('sw.js', SITE), sw);
console.log(versao === antes ? `Nada mudou: versão ${versao}.` : `Versão nova: ${antes} → ${versao}, com ${novos.length} arquivos.`);
