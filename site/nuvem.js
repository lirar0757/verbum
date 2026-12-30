// Conta Google, progresso na nuvem e amigos (Supabase).
import { SUPABASE_URL, SUPABASE_CHAVE } from './config.js';
import { fundir } from './logica.js';

export const ligada = !!(SUPABASE_URL && SUPABASE_CHAVE);
let sb, eu;
const ok = ({ data, error }) => { if (error) throw error; return data; };

// Devolve { id, email, nome } de quem está logado, ou null.
export async function iniciar() {
  if (!sb) await new Promise((certo, erro) => {
    const s = document.createElement('script');
    s.src = 'vendor/supabase.js'; s.onload = certo; s.onerror = () => erro(Error('supabase.js não carregou'));
    document.head.append(s);
  });
  sb ||= window.supabase.createClient(SUPABASE_URL, SUPABASE_CHAVE, { auth: { flowType: 'pkce' } });
  const u = ok(await sb.auth.getSession()).session?.user;
  eu = u?.id;
  return u ? { id: u.id, email: u.email || '', nome: String(u.user_metadata?.full_name || u.user_metadata?.name || '').trim().split(/\s+/)[0].slice(0, 30) } : null;
}
export const entrar = async () => ok(await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } }));
export const sair = async () => ok(await sb.auth.signOut({ scope: 'local' }));

// Texto estável para comparar: o banco devolve as chaves em outra ordem.
const canonico = v => JSON.stringify(v, (_, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a < b ? -1 : 1)) : x);

// Une o progresso daqui com o da nuvem. `versao` evita que dois aparelhos se sobrescrevam.
export async function sincronizar(local, limpar) {
  for (let i = 0; i < 6; i++) {
    const r = ok(await sb.from('progresso').select('dados,versao').eq('id', eu).maybeSingle());
    const remoto = r && limpar(r.dados), junto = remoto ? fundir(remoto, local()) : local();
    if (r && canonico(junto) === canonico(r.dados)) return junto;
    if (r) {
      if (ok(await sb.from('progresso').update({ dados: junto, versao: r.versao + 1 }).eq('id', eu).eq('versao', r.versao).select('versao')).length) return junto;
    } else {
      const { error } = await sb.from('progresso').insert({ id: eu, dados: junto });
      if (!error) return junto;
      if (error.code !== '23505') throw error;
    }
  }
  throw Error('conflito ao salvar');
}
export const publicar = async resumo => ok(await sb.from('perfis').update(resumo).eq('id', eu));

export async function amigos() {
  const [perfis, lacos] = await Promise.all([sb.from('perfis').select('*').then(ok), sb.from('amizades').select('*').then(ok)]);
  const p = Object.fromEntries(perfis.map(x => [x.id, x]));
  return { tag: p[eu]?.tag,
    lista: lacos.filter(l => l.aceita).map(l => ({ laco: l.id, ...p[l.de === eu ? l.para : l.de] })).filter(x => x.tag),
    recebidos: lacos.filter(l => !l.aceita && l.para === eu).map(l => ({ laco: l.id, ...p[l.de] })).filter(x => x.tag),
    enviados: lacos.filter(l => !l.aceita && l.de === eu).map(l => ({ laco: l.id, tag: l.para_tag })) };
}
export const pedir = async n => ok(await sb.rpc('pedir_amizade', { p_tag: n }));
export const aceitar = async id => ok(await sb.rpc('aceitar_amizade', { p_id: id }));
export const desfazer = async id => ok(await sb.from('amizades').delete().eq('id', id));
export const chaveLembrete = async () => ok(await sb.rpc('chave_lembrete'));
export const salvarLembrete = async (endpoint, p256dh, auth, hora, fuso) => ok(await sb.rpc('salvar_lembrete', { p_endpoint: endpoint, p_p256dh: p256dh, p_auth: auth, p_hora: hora, p_fuso: fuso }));
export const apagarLembrete = async endpoint => ok(await sb.rpc('apagar_lembrete', { p_endpoint: endpoint }));
export async function apagarConta() { ok(await sb.rpc('apagar_conta')); await sb.auth.signOut({ scope: 'local' }); }
