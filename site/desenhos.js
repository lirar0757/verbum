// Ilustrações em SVG: a ovelha (Pantufo), os avatares, os ícones e o emblema de cada parte da Bíblia.
export function ovelha(humor = 'feliz', classe = '') {
  const olhos = humor === 'festa'
    ? '<path d="M75 82q6-9 12 0M103 82q6-9 12 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
    : `<circle cx="81" cy="80" r="8" fill="#fff"/><circle cx="109" cy="80" r="8" fill="#fff"/><circle cx="${humor === 'le' ? 82 : 83}" cy="${humor === 'le' ? 84 : 80}" r="4" fill="#2d1b4e"/><circle cx="${humor === 'le' ? 108 : 107}" cy="${humor === 'le' ? 84 : 80}" r="4" fill="#2d1b4e"/>`;
  const boca = humor === 'triste' ? 'M88 105q7-7 14 0' : humor === 'festa' ? 'M86 98q9 14 18 0z' : 'M87 99q8 8 16 0';
  return `<svg class="ov ${classe}" viewBox="0 0 190 190" aria-hidden="true">
<ellipse cx="95" cy="180" rx="58" ry="8" fill="#2d1b4e" opacity=".18"/>
<path d="M70 145v30M120 145v30" stroke="#4a3270" stroke-width="13" stroke-linecap="round"/>
<g fill="#d9cdee"><circle cx="50" cy="122" r="27"/><circle cx="78" cy="140" r="27"/><circle cx="112" cy="141" r="27"/><circle cx="141" cy="121" r="27"/></g>
<g fill="#fff1d3"><circle cx="95" cy="104" r="50"/><circle cx="46" cy="108" r="25"/><circle cx="50" cy="78" r="23"/><circle cx="144" cy="108" r="25"/><circle cx="140" cy="78" r="23"/><circle cx="76" cy="130" r="25"/><circle cx="114" cy="130" r="25"/></g>
<path d="M62 70q-28-6-32 12 18 12 34 3zM128 70q28-6 32 12-18 12-34 3z" fill="#4a3270"/>
<path d="M62 74q0-32 33-32t33 32q0 44-33 44T62 74z" fill="#5d4189"/><path d="M95 118q-33 0-33-44 8 34 40 36 10 0 16-4-8 12-23 12z" fill="#4a3270"/>
<g fill="#fff1d3"><circle cx="72" cy="44" r="16"/><circle cx="95" cy="35" r="19"/><circle cx="118" cy="44" r="16"/></g>
${olhos}<path d="${boca}" fill="${humor === 'festa' ? '#ff5a4d' : 'none'}" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="71" cy="95" r="5" fill="#ff8b80" opacity=".7"/><circle cx="119" cy="95" r="5" fill="#ff8b80" opacity=".7"/>
${humor === 'le' ? '<path d="M52 130q24-10 43 4 19-14 43-4v34q-24-9-43 4-19-13-43-4z" fill="#ff5a4d"/><path d="M58 128q20-8 37 5v29q-17-11-37-5zM132 128q-20-8-37 5v29q17-11 37-5z" fill="#fff"/><path d="M66 138q12-3 22 4M66 147q12-3 22 4M124 138q-12-3-22 4M124 147q-12-3-22 4" stroke="#c9bbdf" stroke-width="3" fill="none"/>' : ''}</svg>`;
}
export const colinas = `<svg class="cena" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<circle cx="800" cy="170" r="190" fill="var(--sol2)" opacity=".55"/><circle cx="800" cy="170" r="125" fill="var(--sol2)"/>
<path d="M0 330Q190 235 400 318T1000 270V400H0z" fill="#ff9340"/><path d="M0 362Q260 285 540 352T1000 312V400H0z" fill="#ff5a4d"/>
<path d="M0 392Q300 340 620 380T1000 352V400H0z" fill="#c2255c"/></svg>`;
const pessoa = (fundo, atras, roupa, frente, extra = '') => `<svg class="av" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="60" fill="${fundo}"/>${atras}
<path d="M18 104c5-20 20-27 42-27s37 7 42 27a60 60 0 0 1-84 0z" fill="${roupa}"/><path d="M48 70h24v13q-12 11-24 0z" fill="#b9754a"/>
<circle cx="36" cy="55" r="6" fill="#c9845a"/><circle cx="84" cy="55" r="6" fill="#c9845a"/><path d="M36 48q0-24 24-24t24 24q0 31-24 31T36 48z" fill="#d9976b"/>${frente}
<circle cx="50" cy="53" r="3.5" fill="#2d1b4e"/><circle cx="70" cy="53" r="3.5" fill="#2d1b4e"/><path d="M52 65q8 7 16 0" fill="none" stroke="#2d1b4e" stroke-width="3" stroke-linecap="round"/><circle cx="43" cy="61" r="4" fill="#ff8b80" opacity=".6"/><circle cx="77" cy="61" r="4" fill="#ff8b80" opacity=".6"/>${extra}</svg>`;
const AVATARES = {
  m: pessoa('#8fd3f4', '', '#1971c2', '<path d="M33 50c-3-22 8-34 28-34 19 0 30 12 26 34-3-3-4-8-5-12-14 1-26-1-33-7-3 8-9 12-16 19z" fill="#3b2416"/>', '<path d="M46 45q4-3 8 0M66 45q4-3 8 0" fill="none" stroke="#3b2416" stroke-width="3" stroke-linecap="round"/>'),
  f: pessoa('#ffb3c7', '<path d="M28 92c-6-14-2-26-1-42 1-23 13-35 33-35s32 12 33 35c1 16 5 28-1 42-20 8-44 8-64 0z" fill="#5a2f1c"/>', '#c2255c', '<path d="M34 52c-2-22 8-32 26-32s28 10 26 32c-6-5-10-12-12-20-8 9-24 11-40 20z" fill="#5a2f1c"/>', '<path d="M46 44q4-3 8 0M66 44q4-3 8 0" fill="none" stroke="#5a2f1c" stroke-width="2.5" stroke-linecap="round"/><path d="M46 51l-3-2M74 51l3-2" stroke="#2d1b4e" stroke-width="2" stroke-linecap="round"/>'),
};
export const NOMES_AVATAR = { m: 'Masculino', f: 'Feminino' };
export const avatar = a => AVATARES[a] || ovelha('feliz', 'av');
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const icones = {
  trilha: ic('<path d="M6 20c8 0 12-3 12-6s-12-3-12-6 5-4 11-4"/>'),
  biblia: ic('<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14"/>'),
  perfil: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>'),
  fechar: ic('<path d="M5 5l14 14M19 5L5 19"/>'),
  voltar: ic('<path d="M20 12H4m7-7l-7 7 7 7"/>'),
  visto: '<svg class="v" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l5 5L19 7"/></svg>',
  chama: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 1c1 5 7 7 7 14a8 8 0 0 1-16 0c0-4 2-6 4-8 0 2 1 3 2 3 2-2 3-5 3-9z" fill="#d83a2d"/><path d="M12 12c1 2 4 3 4 6a4 4 0 0 1-8 0c0-3 3-4 4-6z" fill="#ffe07a"/></svg>',
  diamante: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12l5 6-11 13L1 9z" fill="#22a7e0"/><path d="M6 3l3 6 3-6 3 6 3-6h-3l-3 0-3 0zM9 9l3 13 3-13z" fill="#bdeaff"/><path d="M1 9h22" stroke="#0b6d9c" stroke-width="1"/></svg>',
  bloqueio: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l9 3v7c0 6-4 10-9 12-5-2-9-6-9-12V4z" fill="#1971c2"/><path d="M12 1l9 3v7c0 6-4 10-9 12z" fill="#125596"/><path d="M12.6 5c.6 3 4 4.3 4 8.3a4.7 4.7 0 0 1-9.2 0c0-2.2 1-3.4 2.2-4.6 0 1.1.6 1.7 1.2 1.7 1.2-1.1 1.8-3 1.8-5.4z" fill="#d6ebff"/></svg>',
  amigos: ic('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.6-4 3.3-6 7-6s6.4 2 7 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5c2.2.8 3.6 2.6 4 5.5"/>'),
  loja: ic('<path d="M6 3h12l4 6-10 12L2 9zM2 9h20M9 9l3 12 3-12"/>'),
  google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.6z"/><path fill="#34a853" d="M12 23.5c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v3a11.5 11.5 0 0 0 10.2 6.3z"/><path fill="#fbbc05" d="M5.6 14.2a6.9 6.9 0 0 1 0-4.4v-3H1.8a11.5 11.5 0 0 0 0 10.4z"/><path fill="#ea4335" d="M12 5.1c1.7 0 3.2.6 4.4 1.7l3.3-3.3A11.5 11.5 0 0 0 1.8 6.8l3.8 3C6.5 7.1 9 5.1 12 5.1z"/></svg>',
  medalha: '<svg viewBox="0 0 52 52" aria-hidden="true"><path d="M15 28l-5 20 10-4 6 6V28zM37 28l5 20-10-4-6 6V28z" fill="currentColor" opacity=".55"/><circle cx="26" cy="20" r="18" fill="currentColor"/><path d="M26 9l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#fff"/></svg>',
};
const em = d => `<svg viewBox="0 0 64 64" aria-hidden="true">${d}</svg>`;
export const emblemas = {
  lei: em('<path d="M6 60V22a13 13 0 0 1 26 0v38zM32 60V22a13 13 0 0 1 26 0v38z" fill="#ffe3c2"/><path d="M12 26h14M12 34h14M12 42h14M38 26h14M38 34h14M38 42h14" stroke="#e8590c" stroke-width="3"/>'),
  historia: em('<path d="M12 60V22H8V8h9v6h9V8h12v6h9V8h9v14h-4v38z" fill="#ffd6e4"/><path d="M25 60V46a7 7 0 0 1 14 0v14zM30 26h4v9h-4z" fill="#c2255c"/>'),
  poesia: em('<path d="M12 8c-4 30 4 46 22 48 16 0 20-12 12-24S38 12 50 6" fill="none" stroke="#e8dbff" stroke-width="7" stroke-linecap="round"/><path d="M20 14v33M28 14v39M36 14v40M12 13h34" stroke="#e8dbff" stroke-width="3"/>'),
  profetas: em('<path d="M14 10h36v44H14z" fill="#d6ebff"/><path d="M8 6h48v9H8zM8 49h48v9H8z" fill="#fff"/><path d="M21 23h22M21 31h22M21 39h14" stroke="#1971c2" stroke-width="3"/>'),
  evangelhos: em('<path d="M6 42h52l-9 15H15z" fill="#fff"/><path d="M33 5v32h20C51 22 44 11 33 5z" fill="#c8f7ee"/><path d="M29 13v24H12c3-11 9-19 17-24z" fill="#fff"/>'),
  cartas: em('<path d="M5 14h54v38H5z" fill="#ffe8cc"/><path d="M5 14l27 22 27-22" fill="none" stroke="#a14b00" stroke-width="3"/><circle cx="32" cy="38" r="7" fill="#ff5a4d"/>'),
};
