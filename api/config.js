import { db } from './_db.js'
import { authed } from './_auth.js'

export default async function handler(req, res) {
  try {
    if (!authed(req)) return res.status(401).json({ error: 'unauthorized' })
    if (req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed' })
    const c = (await db()).collection('config')
    const { catalog, settings } = req.body || {}
    if (Array.isArray(catalog)) {
      const items = catalog.map((x) => ({ id: String(x.id), name: String(x.name).slice(0, 100), price: Number(x.price) || 0 }))
      await c.updateOne({ _id: 'catalog' }, { $set: { items } }, { upsert: true })
    }
    if (settings && typeof settings === 'object') {
      const s = {
        logo: String(settings.logo || '').slice(0, 1_500_000),
        logoSize: Number(settings.logoSize) || 64,
        showLogo: !!settings.showLogo,
        address: String(settings.address || '').slice(0, 500),
        phone: String(settings.phone || '').slice(0, 100),
        thanks: String(settings.thanks || '').slice(0, 500),
      }
      await c.updateOne({ _id: 'settings' }, { $set: s }, { upsert: true })
    }
    res.json({ ok: true })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: e.message || String(e) })
  }
}
