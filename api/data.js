import { db } from './_db.js'
import { authed } from './_auth.js'

export default async function handler(req, res) {
  try {
    if (!authed(req)) return res.status(401).json({ error: 'unauthorized' })
    const d = await db()
    const [cat, set, bills] = await Promise.all([
      d.collection('config').findOne({ _id: 'catalog' }),
      d.collection('config').findOne({ _id: 'settings' }),
      d.collection('bills').find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(2000).toArray(),
    ])
    let settings = null
    if (set) { const { _id, ...rest } = set; settings = rest }
    res.json({ catalog: cat?.items ?? null, settings, bills })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: e.message || String(e) })
  }
}
