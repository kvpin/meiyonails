import { MongoClient } from 'mongodb'

let cached
export async function db() {
  if (!cached) {
    cached = new MongoClient(process.env.MONGODB_URI)
      .connect()
      .then(async (c) => {
        const d = c.db('meiyonails')
        await d.collection('bills').createIndex({ code: 1 }, { unique: true })
        return d
      })
      .catch((e) => { cached = null; throw e })
  }
  return cached
}