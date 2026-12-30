// Frases do Pantufo. {nome} e {dias} são trocados na hora. Para mudar, edite aqui e publique a função de novo.
export const FRASES: [string, string][] = [
  ['Não deixe o Pantufo triste', '{nome}, falta só a leitura de hoje.'],
  ['O Pantufo não consegue dormir', 'Ele só fecha os olhos depois da sua leitura de hoje.'],
  ['O Pantufo está contando ovelhinhas', 'Falta uma: você. Vem ler o trecho de hoje.'],
  ['Bééé! Cadê você, {nome}?', 'O Pantufo guardou seu lugar na trilha.'],
  ['O Pantufo já abriu a Bíblia', 'Só está esperando você para começar.'],
  ['Uns minutinhos com o Pantufo?', 'A leitura de hoje ainda está esperando por você.'],
  ['O Pantufo está olhando para a porta', 'Ele jurou que você vinha ler hoje.'],
];
// Entram no sorteio para quem tem ofensiva de 2 dias ou mais.
export const OFENSIVA: [string, string][] = [
  ['{dias} dias seguidos!', '{nome}, leia hoje para manter sua ofensiva.'],
  ['O Pantufo está segurando sua ofensiva', 'São {dias} dias, e a lã dele está cansando. Corre!'],
];
export function escolher(nome: string, dias: number, dia: string, aparelho: string): { titulo: string; corpo: string } {
  const todas = dias >= 2 ? [...FRASES, ...OFENSIVA] : FRASES;
  let n = Math.floor(Date.parse(dia) / 864e5); for (const c of aparelho.slice(-12)) n += c.charCodeAt(0); // muda a cada dia, sem repetir em seguida
  const poe = (s: string) => { const t = nome ? s.replace('{nome}', nome) : s.replace(/, \{nome\}|\{nome\}, /, ''); return (t[0].toUpperCase() + t.slice(1)).replace('{dias}', String(dias)); };
  const [t, c] = todas[n % todas.length];
  return { titulo: poe(t), corpo: poe(c) };
}
