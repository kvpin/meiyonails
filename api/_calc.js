export function totalOf(items, disc) {
  const sub = items.reduce((a, i) => a + i.price * i.qty, 0)
  const v = Number(disc?.v) || 0
  const raw = disc?.t === '%' ? (sub * v) / 100 : v
  return Math.round(sub - Math.min(Math.max(raw, 0), sub))
}