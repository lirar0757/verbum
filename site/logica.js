// Regras do app, sem tela: plano, ofensiva, diamantes, conquistas e junção de aparelhos. Testado em testes/.

export const DIAS = 364;
const PALAVRAS_POR_MINUTO = 200;

/* ---------- datas (sempre no fuso da pessoa) ---------- */
export const dataLocal = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const emDias = s => { const [a, m, d] = s.split('-').map(Number); return Date.UTC(a, m - 1, d) / 864e5; };
export const diferenca = (de, ate) => emDias(ate) - emDias(de);
export const somarDias = (s, n) => new Date((emDias(s) + n) * 864e5).toISOString().slice(0, 10);

/* ---------- plano ---------- */
// Plano de Leitura Bíblica Capa-a-Capa, de VoltemosAoEvangelho.com. Uma linha por mês, uma leitura por dia.
// Correções de digitação da tabela original: Ex 34-35 -> 36-38, Jó 35-27 -> 35-37, Sl 43-48 -> 43-47, Sl 74-78 -> 74-77, Ne 1-4 -> 1-5, 2Cp -> 2Co.
// São 364 leituras: a tabela deixa o dia 31 do último mês livre.
const CRONOGRAMA = `
Gn 1-3,4-6,7-9,10-12,13-16,17-19,20-22,23-24,25-27,28-30,31-32,33-35,36-37,38-40,41-42,43-45,46-47,48-50;Ex 1-4,5-7,8-10,11-13,14-16,17-20,21-23,24-26,27-29,30-32,33-35,36-38,39-40
Lv 1-4,5-7,8-10,11-13,14-15,16-18,19-21,22-23,24-25,26-27;Nm 1-2,3-4,5-7,8-10,11-13,14-15,16-18,19-21,22-24,25-26,27-29,30-32,33-34,35-36;Dt 1-2,3-4,5-7,8-11
Dt 12-14,15-18,19-22,23-26,27-28,29-31,32-34;Js 1-4,5-8,9-11,12-14,15-16,17-19,20-22,23-24;Jz 1-3,4-6,7-9,10-12,13-16,17-19,20-21;Rt 1-4;1Sm 1-3,4-7,8-10,11-14,15-17,18-20,21-24,25-27
1Sm 28-31;2Sm 1-3,4-7,8-11,12-14,15-17,18-19,20-22,23-24;1Re 1-2,3-5,6-7,8-9,10-11,12-14,15-17,18-20,21-22;2Re 1-4,5-7,8-10,11-14,15-17,18-19,20-23,24-25;1Cr 1-2,3-5,6,7-8
1Cr 9-11,12-15,16-18,19-22,23-25,26-29;2Cr 1-4,5-7,8-11,12-15,16-19,20-23,24-26,27-29,30-32,33-36;Ed 1-2,3-6,7-10;Ne 1-5,6-7,8-10,11-13;Et 1-4,5-10;Jó 1-2,3-5,6-8,9-11,12-15,16-20
Jó 21-25,26-28,29-31,32-34,35-37,38-40,41-42;Sl 1-7,8-14,15-18,19-23,24-29,30-34,35-37,38-42,43-47,48-53,54-59,60-66,67-69,70-73,74-77,78-83,84-89,90-94,95-102,103-105,106-107,108-113,114-118
Sl 119,120-130,131-136,137-143,144-148,149-150;Pv 1-3,4-6,7-9,10-12,13-15,16-18,19-21,22-24,25-27,28-31;Ec 1-4,5-8,9-12;Ct 1-5,6-8;Is 1-3,4-7,8-10,11-14,15-20,21-24,25-28,29-32,33-36,37-40
Is 41-43,44-47,48-51,52-57,58-62,63-66;Jr 1-3,4-6,7-9,10-13,14-17,18-22,23-25,26-29,30-32,33-36,37-40,41-44,45-48,49-50,51-52;Lm 1-3,4-5;Ez 1-4,5-8,9-12,13-16,17-20,21-23,24-27,28-30
Ez 31-33,34-36,37-39,40-42,43-45,46-48;Dn 1-3,4-6,7-9,10-12;Os 1-5,6-10,11-14;Jl 1-3;Am 1-5,6-9;Ob 1;Jn 1-4;Mq 1-7;Na 1-3;Hc 1-3;Sf 1-3;Ag 1-2;Zc 1-6,7-11,12-14;Ml 1-4;Mt 1-4,5-6,7-9
Mt 10-11,12-13,14-15,16-18,19-21,22-23,24-25,26,27-28;Mc 1-2,3-4,5-6,7-8,9-10,11-12,13-14,15-16;Lc 1,2-3,4-5,6-7,8-9,10-11,12-13,14-16,17-18,19-20,21-22,23-24;Jo 1-2,3-4
Jo 5-6,7-8,9-10,11-12,13-15,16-18,19-21;At 1-2,3-5,6-7,8-9,10-11,12-13,14-16,17-19,20-21,22-24,25-28;Rm 1-3,4-7,8-9,10-12,13-16;1Co 1-4,5-7,8-10,11-13,14-16;2Co 1-4,5-8
2Co 9-13;Gl 1-3,4-6;Ef 1-4,5-6;Fp 1-4;Cl 1-4;1Ts 1-5;2Ts 1-3;1Tm 1-6;2Tm 1-4;Tt 1-3;Fm 1;Hb 1-5,6-9,10-11,12-13;Tg 1-5;1Pe 1-3,4-5;2Pe 1-3;1Jo 1-5;2Jo 1;3Jo 1;Jd 1;Ap 1-4,5-9,10-14,15-19,20-22`;
const SIGLAS = 'Gn Ex Lv Nm Dt Js Jz Rt 1Sm 2Sm 1Re 2Re 1Cr 2Cr Ed Ne Et Jó Sl Pv Ec Ct Is Jr Lm Ez Dn Os Jl Am Ob Jn Mq Na Hc Sf Ag Zc Ml Mt Mc Lc Jo At Rm 1Co 2Co Gl Ef Fp Cl 1Ts 2Ts 1Tm 2Tm Tt Fm Hb Tg 1Pe 2Pe 1Jo 2Jo 3Jo Jd Ap'.split(' ');

// Cada dia é uma lista de capítulos de um só livro.
export const montarPlano = livros => CRONOGRAMA.trim().split(/[\n;]/).flatMap(trecho => {
  const [sigla, dias] = trecho.split(' '), l = livros[SIGLAS.indexOf(sigla)];
  return dias.split(',').map(d => {
    const [a, b = a] = d.split('-').map(Number);
    return Array.from({ length: b - a + 1 }, (_, i) => ({ k: `${l.id}.${a + i}`, l: l.id, c: a + i, n: l.palavras[a + i - 1] }));
  });
});

// "Gênesis 1–3, Mateus 1"
export function resumo(caps, nomes) {
  const g = [];
  for (const { l, c } of caps) {
    const u = g[g.length - 1];
    if (u && u.l === l && u.b === c - 1) u.b = c; else g.push({ l, a: c, b: c });
  }
  return g.map(x => `${nomes[x.l]} ${x.a}${x.b > x.a ? '–' + x.b : ''}`).join(', ');
}
export const minutos = caps => Math.max(1, Math.round(caps.reduce((s, c) => s + c.n, 0) / PALAVRAS_POR_MINUTO));

/* ---------- progresso ----------
S = { nome, avatar, inicio, som, fonte, em,        ajustes; vale o conjunto com `em` (hora da mudança) mais recente
      lidos:     { 'GEN.1': 'AAAA-MM-DD' },
      leu:       { 'AAAA-MM-DD': 1 leu | 2 bloqueio usado | 3 ofensiva perdida },
      guardados: { 'GEN.1:1': { t, em, fora } },
      compras:   { id: 'AAAA-MM-DD' } }
Ofensiva, diamantes e bloqueios são sempre calculados a partir disso. Assim, juntar dois aparelhos é só unir os registros. */
export const DIAMANTES = { capitulo: 5, conquista: 10, bloqueio: 100 };
export const MAX_BLOQUEIOS = 2, BLOQUEIOS_INICIAIS = 1;

export const inicial = () => ({ nome: '', avatar: '', inicio: '', som: true, fonte: 19, em: 0, lidos: {}, leu: {}, guardados: {}, compras: {} });

const DATA = /^\d{4}-\d\d-\d\d$/;
const filtrar = (o, f) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).map(([k, v]) => [k, f(k, v)]).filter(([, v]) => v !== undefined));
// Aceita dados de fora (nuvem, texto colado, versão antiga) e devolve só o que é válido.
export function normalizar(b, livros) {
  b = b && typeof b === 'object' ? b : {};
  const total = Object.fromEntries(livros.map(l => [l.id, l.palavras.length]));
  const existe = k => { const m = /^(\w{3})\.([1-9]\d*)$/.exec(k); return !!m && +m[2] <= (total[m[1]] || 0); };
  const data = v => DATA.test(v) ? v : '2026-01-01';
  return {
    nome: String(b.nome || '').slice(0, 30), avatar: ['m', 'f'].includes(b.avatar) ? b.avatar : '', inicio: DATA.test(b.inicio) ? b.inicio : '', som: b.som !== false,
    fonte: Math.min(27, Math.max(15, +b.fonte || 19)), em: +b.em || (b.inicio ? 1 : 0),
    lidos: filtrar(b.lidos, (k, v) => existe(k) ? data(v) : undefined),
    leu: filtrar(b.leu || b.of?.leu, (k, v) => DATA.test(k) && [1, 2, 3].includes(v) ? v : undefined),
    guardados: filtrar(b.guardados, (k, v) => !/:\d+$/.test(k) || !existe(k.split(':')[0]) ? undefined
      : typeof v === 'string' ? { t: v.slice(0, 2000), em: 1, fora: false } : { t: String(v?.t || '').slice(0, 2000), em: +v?.em || 1, fora: !!v?.fora }),
    compras: filtrar(b.compras, (k, v) => /^[\w-]{1,40}$/.test(k) ? data(v) : undefined),
  };
}

const unir = (a, b, f) => { const r = { ...a }; for (const k in b) r[k] = k in r ? f(r[k], b[k]) : b[k]; return r; };
const menor = (x, y) => x < y ? x : y;
export function fundir(a, b) {
  const { nome, avatar, inicio, som, fonte, em } = b.em >= a.em ? b : a;
  return { nome, avatar, inicio, som, fonte, em, lidos: unir(a.lidos, b.lidos, menor), leu: unir(a.leu, b.leu, menor),
    guardados: unir(a.guardados, b.guardados, (x, y) => y.em >= x.em ? y : x), compras: unir(a.compras, b.compras, menor) };
}

/* ---------- ofensiva ---------- */
const ultimoDia = (leu, ate) => Object.keys(leu).filter(d => d <= ate).sort().at(-1);
export function ofensiva(S, hoje) {
  let d = S.leu[hoje] ? hoje : somarDias(hoje, -1), n = 0;
  for (; S.leu[d] === 1 || S.leu[d] === 2; d = somarDias(d, -1)) if (S.leu[d] === 1) n++;
  return n;
}
export function melhorOfensiva(S) {
  let n = 0, m = 0, ant;
  for (const d of Object.keys(S.leu).sort()) {
    if (S.leu[d] === 3 || (ant && diferenca(ant, d) > 1)) n = 0;
    if (S.leu[d] === 1) m = Math.max(m, ++n);
    ant = d;
  }
  return m;
}
export const bloqueios = S => Math.max(0, BLOQUEIOS_INICIAIS + Object.keys(S.compras).length - Object.values(S.leu).filter(v => v === 2).length);

// Fecha os dias que passaram sem leitura: gasta bloqueios se eles cobrirem tudo; senão, a ofensiva se perde.
export function acertarDias(S, hoje) {
  const ontem = somarDias(hoje, -1), u = ultimoDia(S.leu, hoje);
  if (!u || u >= ontem || S.leu[u] === 3) return S;
  const falta = diferenca(u, ontem), marca = falta <= bloqueios(S) ? 2 : 3, leu = { ...S.leu };
  if (marca === 3) leu[somarDias(u, 1)] = 3;
  else for (let i = 1; i <= falta; i++) leu[somarDias(u, i)] = 2;
  return { ...S, leu };
}
export function lerCapitulo(S, k, hoje) {
  S = acertarDias(S, hoje);
  return { ...S, lidos: { ...S.lidos, [k]: S.lidos[k] || hoje }, leu: { ...S.leu, [hoje]: 1 } };
}

/* ---------- conquistas e diamantes ---------- */
export const PARTES = {
  lei: ['A Lei', 'de Gênesis a Deuteronômio'],
  historia: ['História', 'de Josué a Ester'],
  poesia: ['Poesia', 'de Jó a Cânticos'],
  profetas: ['Os Profetas', 'de Isaías a Malaquias'],
  evangelhos: ['Evangelhos e Atos', 'de Mateus a Atos'],
  cartas: ['Cartas e Apocalipse', 'de Romanos a Apocalipse'],
};
export function conquistas(S, livros) {
  const n = Object.keys(S.lidos).length, m = melhorOfensiva(S);
  const pronto = Object.fromEntries(livros.map(l => [l.id, l.palavras.every((_, i) => S.lidos[`${l.id}.${i + 1}`])]));
  return [
    ...[1, 10, 50, 100, 250, 500].map(q => ({ id: 'cap' + q, nome: q === 1 ? 'Primeiro capítulo' : `${q} capítulos`, desc: q === 1 ? 'Leia seu primeiro capítulo' : `Leia ${q} capítulos`, frase: q === 1 ? 'Li meu primeiro capítulo da Bíblia' : `Já li ${q} capítulos da Bíblia`, tem: n >= q })),
    ...[3, 7, 30, 100, 365].map(q => ({ id: 'of' + q, nome: `${q} dias de ofensiva`, desc: `Leia ${q} dias seguidos`, frase: `${q} dias seguidos lendo a Bíblia`, tem: m >= q })),
    ...Object.entries(PARTES).map(([s, [nome, quais]]) => ({ id: 'parte-' + s, nome, desc: `Termine ${quais}`, frase: `Terminei ${quais}`, tem: livros.every(l => l.secao !== s || pronto[l.id]) })),
    { id: 'biblia', nome: 'Bíblia inteira', desc: 'Leia todos os 1.189 capítulos', frase: 'Li a Bíblia inteira', tem: livros.every(l => pronto[l.id]) },
    ...livros.map(l => ({ id: 'livro-' + l.id, livro: l.id, nome: l.nome, desc: `Termine ${l.nome}`, frase: `Terminei de ler ${l.nome}`, tem: pronto[l.id] })),
  ];
}
export const diamantes = (S, livros) => Math.max(0, Object.keys(S.lidos).length * DIAMANTES.capitulo
  + conquistas(S, livros).filter(c => c.tem).length * DIAMANTES.conquista - Object.keys(S.compras).length * DIAMANTES.bloqueio);
export function comprarBloqueio(S, livros, hoje, id) {
  S = acertarDias(S, hoje); // bloqueio comprado hoje não salva dias que já passaram
  if (diamantes(S, livros) < DIAMANTES.bloqueio || bloqueios(S) >= MAX_BLOQUEIOS) return null;
  return { ...S, compras: { ...S.compras, [id]: hoje } };
}

// Resumo que os amigos veem. `vale_ate`: até quando a ofensiva resiste sem nova leitura.
export function resumoPublico(S, hoje) {
  const u = Object.keys(S.leu).filter(d => d <= hoje && S.leu[d] !== 3).sort().at(-1), n = ofensiva(S, hoje);
  const lido = Object.keys(S.leu).filter(d => S.leu[d] === 1).sort().at(-1) || null;
  return { nome: S.nome, avatar: S.avatar, ofensiva: n, melhor: melhorOfensiva(S), capitulos: Object.keys(S.lidos).length,
    ultimo_dia: lido, vale_ate: n ? somarDias(u, 1 + bloqueios(S)) : null };
}
export const tag = n => '#' + n;
