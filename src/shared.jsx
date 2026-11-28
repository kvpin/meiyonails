export const rp = (n) => 'Rp' + Math.round(n || 0).toLocaleString('id-ID')
export const pad = (n) => String(n).padStart(2, '0')
export const DAY = 864e5
export const uid = () => Math.random().toString(36).slice(2, 9)
export const nowLocal = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
export const fmtDate = (s) => {
  if (!s) return '-'
  const d = new Date(s)
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()} pukul ${pad(d.getHours())}.${pad(d.getMinutes())}`
}
export function calc(items, disc) {
  const sub = items.reduce((a, i) => a + (Number(i.price) || 0) * i.qty, 0)
  const raw = disc.t === '%' ? (sub * (Number(disc.v) || 0)) / 100 : Number(disc.v) || 0
  const d = Math.min(Math.max(raw, 0), sub)
  return { sub, disc: d, total: sub - d }
}

export const inp = 'w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose/40'
export const btn = 'inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40'
export const btn2 = 'inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose px-3 py-2 text-sm font-semibold text-rose hover:bg-pink-50'
export const card = 'rounded-2xl bg-white p-4 shadow-sm border border-pink-100'

export const DEF_SET = {
  logo: '', logoSize: 64, showLogo: true,
  address: 'Jl. Contoh No. 1, Tangerang',
  phone: '0812-3456-7890',
  thanks: 'Terima kasih sudah mempercantik kukumu di MeiyoNails 💅',
}

export function Bill({ b, s, id }) {
  const c = calc(b.items, b.disc)
  return (
    <div id={id} className="rounded-2xl border border-pink-100 bg-white p-6 text-[15px] text-ink">
      <div className="text-center">
        {s.showLogo && s.logo && (
          <img src={s.logo} alt="logo" style={{ width: s.logoSize, height: s.logoSize }} className="mx-auto mb-3 rounded-full object-cover" />
        )}
        <h2 className="text-2xl font-bold text-rose">MeiyoNails</h2>
        <p className="mt-1 whitespace-pre-line text-[13px] leading-snug">{s.address}</p>
        <p className="text-[13px]">{s.phone}</p>
      </div>
      <hr className="my-4 border-dashed border-gray-300" />
      <div className="space-y-1 text-[13px]">
        <div className="flex justify-between gap-3"><span>Tanggal</span><span className="text-right">{fmtDate(b.date)}</span></div>
        <div className="flex justify-between gap-3"><span>Tamu</span><span>{b.guest || '-'}</span></div>
        <div className="flex justify-between gap-3"><span>WhatsApp</span><span>{b.wa || '-'}</span></div>
      </div>
      <hr className="my-4 border-dashed border-gray-300" />
      {b.items.length === 0 && <p className="py-3 text-center text-xs text-gray-400">Belum ada item</p>}
      {b.items.map((i) => (
        <div key={i.id} className="flex items-start justify-between gap-3 py-1">
          <span className="flex min-w-0 flex-1 gap-1.5">
            <span>{i.name}</span>
            <span className="shrink-0 whitespace-nowrap text-gray-500">x{i.qty}</span>
          </span>
          <span className="shrink-0 whitespace-nowrap text-right">{rp(i.price * i.qty)}</span>
        </div>
      ))}
      <hr className="my-4 border-dashed border-pink-300" />
      <div className="flex justify-between"><span>Subtotal</span><span className="whitespace-nowrap">{rp(c.sub)}</span></div>
      <div className="flex justify-between"><span>Diskon{b.disc.t === '%' ? ` (${b.disc.v || 0}%)` : ''}</span><span className="whitespace-nowrap">-{rp(c.disc)}</span></div>
      <div className="mt-1 flex justify-between text-lg font-bold text-rose"><span>TOTAL</span><span className="whitespace-nowrap">{rp(c.total)}</span></div>
      <p className="mt-5 text-center text-[13px] italic">{s.thanks}</p>
    </div>
  )
}