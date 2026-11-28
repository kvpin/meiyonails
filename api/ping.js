import { MongoClient } from 'mongodb'

export default async function handler(req, res) {
  const env = {
    MONGODB_URI: !!process.env.MONGODB_URI,
    ADMIN_EMAIL: !!process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: !!process.env.ADMIN_PASSWORD,
    AUTH_SECRET: !!process.env.AUTH_SECRET,
  }
  try {
    const c = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 6000 })
    await c.connect()
    await c.db('meiyonails').command({ ping: 1 })
    await c.close()
    res.json({ env, mongo: 'OK' })
  } catch (e) {
    res.status(500).json({ env, mongo: 'GAGAL', error: e.message })
  }
}
