// Notificações web sem dependências: criptografia da mensagem (RFC 8291) e identificação do servidor (VAPID, RFC 8292).
const txt = new TextEncoder();
export const b64 = (b: ArrayBuffer | Uint8Array): string => {
  let s = ''; for (const x of new Uint8Array(b as ArrayBuffer)) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export const deB64 = (s: string): Uint8Array => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const junta = (...p: Uint8Array[]): Uint8Array => { const r = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of p) { r.set(x, i); i += x.length; } return r; };
const EC = (name: string) => ({ name, namedCurve: 'P-256' });

export type Chaves = { publica: string; privada: JsonWebKey };
export async function criarChaves(): Promise<Chaves> {
  const k = await crypto.subtle.generateKey(EC('ECDSA'), true, ['sign', 'verify']) as CryptoKeyPair;
  return { publica: b64(await crypto.subtle.exportKey('raw', k.publicKey)), privada: await crypto.subtle.exportKey('jwk', k.privateKey) };
}
const hkdf = async (sal: Uint8Array, base: Uint8Array, info: Uint8Array, n: number) =>
  new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: sal, info }, await crypto.subtle.importKey('raw', base, 'HKDF', false, ['deriveBits']), n * 8));

export async function cifrar(texto: string, p256dh: string, auth: string): Promise<Uint8Array> {
  const dele = deB64(p256dh), eu = await crypto.subtle.generateKey(EC('ECDH'), true, ['deriveBits']) as CryptoKeyPair;
  const minha = new Uint8Array(await crypto.subtle.exportKey('raw', eu.publicKey));
  const segredo = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', dele, EC('ECDH'), false, []) }, eu.privateKey, 256));
  const base = await hkdf(deB64(auth), segredo, junta(txt.encode('WebPush: info\0'), dele, minha), 32);
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const chave = await hkdf(sal, base, txt.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(sal, base, txt.encode('Content-Encoding: nonce\0'), 12);
  const corpo = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, await crypto.subtle.importKey('raw', chave, 'AES-GCM', false, ['encrypt']), junta(txt.encode(texto), new Uint8Array([2]))));
  return junta(sal, new Uint8Array([0, 0, 16, 0, minha.length]), minha, corpo); // tamanho do registro: 4096
}
export async function assinar(endpoint: string, site: string, c: Chaves, agora = Date.now()): Promise<string> {
  const p = (o: unknown) => b64(txt.encode(JSON.stringify(o)));
  const t = `${p({ typ: 'JWT', alg: 'ES256' })}.${p({ aud: new URL(endpoint).origin, exp: Math.floor(agora / 1000) + 43200, sub: site })}`;
  const k = await crypto.subtle.importKey('jwk', c.privada, EC('ECDSA'), false, ['sign']);
  return `vapid t=${t}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, txt.encode(t)))}, k=${c.publica}`;
}
export async function enviar(a: { endpoint: string; p256dh: string; auth: string }, texto: string, site: string, c: Chaves): Promise<number> {
  const r = await fetch(a.endpoint, { method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(10000), body: await cifrar(texto, a.p256dh, a.auth),
    headers: { Authorization: await assinar(a.endpoint, site, c), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '10800', Urgency: 'normal', Topic: 'leitura' } });
  await r.body?.cancel();
  return r.status;
}
