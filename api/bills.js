import { db } from './_db.js'
import { authed } from './_auth.js'

const ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789'
const makeCode = () => Array.from({ length: 6 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('')
const totalOf = (items, disc) => {
  const sub = items.reduce((a, i) => a + i.price * i.qty, 0)
  const v = Number(disc?.v) || 0
  const raw = disc?.t === '%' ? (sub * v) / 100 : v
  return Math.round(sub - Math.min(Math.max(raw, 0), sub))
}

export default async function handler(req, res) {
  try {
    if (!authed(req)) return res.status(401).json({ error: 'unauthorized' })
    const c = (await db()).collection('bills')

    if (req.method === 'POST') {
      const b = req.body?.bill
      if (!b || !Array.isArray(b.items) || !b.items.length) return res.status(400).json({ error: 'Bill kosong' })
      const items = b.items.map((i) => ({ id: String(i.id), name: String(i.name).slice(0, 100), price: Number(i.price) || 0, qty: Math.max(1, Number(i.qty) || 1) }))
      const disc = { t: b.disc?.t === '%' ? '%' : 'Rp', v: Number(b.disc?.v) || 0 }
      const days = [1, 3, 7, 14, 30].includes(Number(b.days)) ? Number(b.days) : 7
      const doc = {
        guest: String(b.guest || '').slice(0, 100),
        wa: String(b.wa || '').slice(0, 30),
        date: String(b.date || '').slice(0, 16),
        items, disc, days,
        total: totalOf(items, disc),
        createdAt: Date.now(),
        expiresAt: Date.now() + days * 864e5,
      }
      for (let n = 0; n < 6; n++) {
        try {
          doc.code = makeCode()
          await c.insertOne({ ...doc })
          return res.json({ bill: doc })
        } catch (e) { if (e.code !== 11000) throw e }
      }
      return res.status(500).json({ error: 'Gagal membuat kode' })
    }

    if (req.method === 'DELETE') {
      await c.deleteOne({ code: String(req.query.code || '') })
      return res.json({ ok: true })
    }
    res.status(405).json({ error: 'Method not allowed' })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: e.message || String(e) })
  }
}
