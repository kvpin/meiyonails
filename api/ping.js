import { db } from './_db.js'

export default async function handler(req, res) {
  const step = []
  try {
    const d = await db()
    step.push('db() + createIndex OK')
    await d.collection('config').findOne({ _id: 'catalog' })
    step.push('baca OK')
    await d.collection('config').updateOne({ _id: 'tes' }, { $set: { t: Date.now() } }, { upsert: true })
    step.push('tulis OK')
    res.json({ hasil: 'SEMUA OK', step })
  } catch (e) {
    res.status(500).json({ hasil: 'GAGAL', step, error: e.message })
  }
}
