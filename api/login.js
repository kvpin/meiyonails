import { sign, safeEq } from './_auth.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.AUTH_SECRET)
    return res.status(500).json({ error: 'Environment variable belum diatur' })
  const { email = '', password = '' } = req.body || {}
  const a = safeEq(String(email).trim().toLowerCase(), process.env.ADMIN_EMAIL.trim().toLowerCase())
  const b = safeEq(password, process.env.ADMIN_PASSWORD)
  if (!(a && b)) {
    await new Promise((r) => setTimeout(r, 700))
    return res.status(401).json({ error: 'Email atau password salah' })
  }
  res.json({ token: sign() })
}