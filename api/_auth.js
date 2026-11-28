import crypto from 'node:crypto'

const hmac = (d) => crypto.createHmac('sha256', process.env.AUTH_SECRET || '').update(d).digest('base64url')

export const sign = () => {
  const p = Buffer.from(JSON.stringify({ exp: Date.now() + 7 * 864e5 })).toString('base64url')
  return `${p}.${hmac(p)}`
}

export function authed(req) {
  const [p, s] = (req.headers.authorization || '').replace('Bearer ', '').split('.')
  if (!p || !s || !process.env.AUTH_SECRET) return false
  const ok = hmac(p)
  if (s.length !== ok.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(ok))) return false
  try { return JSON.parse(Buffer.from(p, 'base64url').toString()).exp > Date.now() } catch { return false }
}

export const safeEq = (a, b) => {
  const h = (x) => crypto.createHash('sha256').update(String(x)).digest()
  return crypto.timingSafeEqual(h(a), h(b))
}