// Chamada de hora em hora pelo banco. Pega quem ainda não leu hoje e está na hora escolhida, e envia um aviso.
// Só responde a quem manda a senha interna, que fica no cofre do banco. E o banco entrega cada aparelho uma vez por dia.
import { criarChaves, enviar, type Chaves } from './push.ts';
import { escolher } from './mensagens.ts';

const SITE = 'https://verbum-jovens.netlify.app';
const env = (k: string) => Deno.env.get(k) ?? '';
const chave = () => { try { const k = JSON.parse(env('SUPABASE_SECRET_KEYS')).default; if (k) return k; } catch { /* projeto com a chave antiga */ } return env('SUPABASE_SERVICE_ROLE_KEY'); };

async function banco(caminho: string, metodo: string, corpo?: unknown, extra: Record<string, string> = {}) {
  const k = chave(), h: Record<string, string> = { apikey: k, 'Content-Type': 'application/json', ...extra };
  if (k.startsWith('eyJ')) h.Authorization = `Bearer ${k}`;
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/${caminho}`, { method: metodo, headers: h, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
  const t = await r.text();
  if (!r.ok) throw Error(`banco ${r.status}: ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}
async function chaves(): Promise<Chaves> {
  const ler = async () => (await banco('push_chaves?select=publica,privada', 'GET'))[0];
  const tem = await ler();
  if (tem) return tem;
  await banco('push_chaves', 'POST', await criarChaves(), { Prefer: 'resolution=ignore-duplicates' });
  return await ler();
}

Deno.serve(async req => {
  try {
    const senha = req.headers.get('x-verbum');
    if (!senha || !await banco('rpc/lembrar_autorizado', 'POST', { p_senha: senha })) return Response.json({ erro: 'não autorizado' }, { status: 401 });
    const c = await chaves(), lista = await banco('rpc/lembretes_devidos', 'POST', {});
    const n = { enviados: 0, removidos: 0, falhas: 0 };
    for (let i = 0; i < lista.length; i += 20) await Promise.all(lista.slice(i, i + 20).map(async (a: { endpoint: string; p256dh: string; auth: string; nome: string; ofensiva: number; dia: string }) => {
      try {
        const s = await enviar(a, JSON.stringify(escolher(a.nome, a.ofensiva, a.dia, a.endpoint)), SITE, c);
        if (s >= 200 && s < 300) n.enviados++;
        else if (s === 404 || s === 410) { await banco(`lembretes?endpoint=eq.${encodeURIComponent(a.endpoint)}`, 'DELETE'); n.removidos++; } // a pessoa desinstalou ou desligou
        else { n.falhas++; console.error('aviso recusado', new URL(a.endpoint).host, s); }
      } catch (e) { n.falhas++; console.error('aviso falhou', String(e)); }
    }));
    return Response.json(n);
  } catch (e) { console.error(e); return Response.json({ erro: 'não deu certo' }, { status: 500 }); }
});
