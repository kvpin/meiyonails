import { db } from './_db.js'

export default async function handler(req, res) {
  try {
    res.setHeader('Cache-Control', 'no-store')
    const d = await db()
    const b = await d.collection('bills').findOne({ code: String(req.query.c || '') })
    if (!b) return res.status(404).json({ error: 'not found' })
    const left = b.expiresAt - Date.now()
    if (left <= 0) return res.json({ expired: true })
    const s = (await d.collection('config').findOne({ _id: 'settings' })) || {}
    res.json({
      expired: false,
      daysLeft: Math.ceil(left / 864e5),
      bill: { guest: b.guest, wa: b.wa, date: b.date, items: b.items, disc: b.disc },
      settings: { logo: s.logo || '', logoSize: s.logoSize || 64, showLogo: s.showLogo ?? true, address: s.address, phone: s.phone, thanks: s.thanks },
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: e.message || String(e) })
  }
}
