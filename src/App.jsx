import { useState, useEffect, useMemo } from 'react'
import { Receipt, Sparkles, BarChart3, Settings, Plus, Minus, Trash2, Printer, Share2, Copy, MessageCircle, Pencil, X, Download } from 'lucide-react'
import { toPng } from 'html-to-image'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

/* ---------- helpers ---------- */
const rp = (n) => 'Rp' + Math.round(n || 0).toLocaleString('id-ID')
const pad = (n) => String(n).padStart(2, '0')
const nowLocal = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}` }
const uid = () => Math.random().toString(36).slice(2, 9)
const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
const fmtDate = (s) => {
  if (!s) return '-'
  const d = new Date(s)
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()} pukul ${pad(d.getHours())}.${pad(d.getMinutes())}`
}
const makeThumb = (src) => new Promise((res) => {
  const img = new Image()
  img.onload = () => {
    const S = 120, c = document.createElement('canvas')
    c.width = c.height = S
    const x = c.getContext('2d')
    x.fillStyle = '#fff'; x.fillRect(0, 0, S, S)
    const r = Math.max(S / img.width, S / img.height)
    const w = img.width * r, h = img.height * r
    x.drawImage(img, (S - w) / 2, (S - h) / 2, w, h)
    res(c.toDataURL('image/jpeg', 0.7))
  }
  img.onerror = () => res('')
  img.src = src
})
const enc = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const dec = (s) => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))))
const DAY = 864e5

function useLS(k, init) {
  const [v, s] = useState(() => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : init } catch { return init } })
  useEffect(() => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* quota */ } }, [k, v])
  return [v, s]
}

function calc(items, disc) {
  const sub = items.reduce((a, i) => a + (Number(i.price) || 0) * i.qty, 0)
  const raw = disc.t === '%' ? (sub * (Number(disc.v) || 0)) / 100 : Number(disc.v) || 0
  const d = Math.min(Math.max(raw, 0), sub)
  return { sub, disc: d, total: sub - d }
}
const status = (expiresAt) => {
  const left = expiresAt - Date.now()
  return left <= 0 ? { active: false, days: 0 } : { active: true, days: Math.ceil(left / DAY) }
}
const linkOf = (b, s) => `${location.origin}${location.pathname}#/b/${enc({ b, s: { address: s.address, phone: s.phone, thanks: s.thanks, logo: s.showLogo ? s.thumb || '' : '', size: s.logoSize } })}`
const waNum = (n) => { const d = (n || '').replace(/\D/g, ''); return d.startsWith('0') ? '62' + d.slice(1) : d }

const inp = 'w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose/40'
const btn = 'inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40'
const btn2 = 'inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose px-3 py-2 text-sm font-semibold text-rose hover:bg-pink-50'
const card = 'rounded-2xl bg-white p-4 shadow-sm border border-pink-100'

const DEF_SET = { logo: '', logoSize: 64, showLogo: true, address: 'Jl. Contoh No. 1, Tangerang', phone: '0812-3456-7890', thanks: 'Terima kasih sudah mempercantik kukumu di MeiyoNails 💅' }
const DEF_CAT = [
  { id: 'c1', name: 'Gel Polish', price: 100000 },
  { id: 'c2', name: 'Nail Extension', price: 250000 },
  { id: 'c3', name: '3D Nail Art', price: 150000 },
  { id: 'c4', name: 'Remove Gel', price: 50000 },
]
const emptyDraft = () => ({ guest: '', wa: '', date: nowLocal(), items: [], disc: { t: 'Rp', v: 0 }, days: 7 })

/* ---------- Bill ---------- */
function Bill({ b, s, id }) {
  const c = calc(b.items, b.disc)
  return (
    <div id={id} className="rounded-2xl border border-pink-100 bg-white p-6 text-[15px] text-ink">
      <div className="text-center">
        {s.showLogo && s.logo && <img src={s.logo} alt="logo" style={{ width: s.logoSize, height: s.logoSize }} className="mx-auto mb-3 rounded-full object-cover" />}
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
        <div key={i.id} className="flex justify-between gap-3 py-1">
          <span>{i.name} <span className="text-gray-500">x{i.qty}</span></span>
          <span className="whitespace-nowrap">{rp(i.price * i.qty)}</span>
        </div>
      ))}
      <hr className="my-4 border-dashed border-pink-300" />
      <div className="flex justify-between"><span>Subtotal</span><span>{rp(c.sub)}</span></div>
      <div className="flex justify-between"><span>Diskon{b.disc.t === '%' ? ` (${b.disc.v || 0}%)` : ''}</span><span>-{rp(c.disc)}</span></div>
      <div className="mt-1 flex justify-between text-lg font-bold text-rose"><span>TOTAL</span><span>{rp(c.total)}</span></div>
      <p className="mt-5 text-center text-[13px] italic">{s.thanks}</p>
    </div>
  )
}

/* ---------- Mode lihat bill pelanggan ---------- */
function Viewer({ data }) {
  const { b, s } = data
  const st = status(b.expiresAt)
  const [busy, setBusy] = useState(false)
  const [img, setImg] = useState('')
  const vs = { ...DEF_SET, ...s, showLogo: !!s.logo, logoSize: s.size || 64 }

  const saveImg = async () => {
    setBusy(true)
    const node = document.getElementById('print-area')
    const opt = { pixelRatio: 3, backgroundColor: '#ffffff' }
    let url = ''
    try { url = await toPng(node, opt) } catch { try { url = await toPng(node, { ...opt, skipFonts: true }) } catch { /* gagal */ } }
    setBusy(false)
    if (!url) return alert('Gagal membuat gambar, coba lagi.')
    try {
      const blob = await (await fetch(url)).blob()
      const file = new File([blob], 'MeiyoNails-Bill.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'Bill MeiyoNails' }); return }
    } catch (e) { if (e?.name === 'AbortError') return }
    const a = document.createElement('a')
    a.href = url; a.download = 'MeiyoNails-Bill.png'; a.click()
    setImg(url)
  }

  return (
    <div className="mx-auto max-w-md p-4">
      <div className={`mb-3 rounded-xl p-3 text-center text-sm font-semibold ${st.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
        {st.active ? `Bill aktif • sisa ${st.days} hari` : 'Bill ini sudah Expired'}
      </div>
      {st.active ? (
        <>
          <Bill b={b} s={vs} id="print-area" />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className={btn} disabled={busy} onClick={saveImg}><Download size={16} /> {busy ? 'Memproses...' : 'Simpan Foto'}</button>
            <button className={btn2} onClick={() => window.print()}><Printer size={16} /> Cetak</button>
          </div>
        </>
      ) : <p className="text-center text-sm text-gray-500">Hubungi MeiyoNails untuk bill terbaru.</p>}
      {img && (
        <div className="fixed inset-0 z-50 flex flex-col items-center overflow-auto bg-black/70 p-4">
          <p className="mb-2 text-center text-sm text-white">Tekan lama gambar → “Simpan ke Foto / Download”</p>
          <img src={img} alt="Bill MeiyoNails" className="w-full max-w-md rounded-xl" />
          <button className={`${btn2} mt-3 bg-white`} onClick={() => setImg('')}><X size={16} /> Tutup</button>
        </div>
      )}
    </div>
  )
}

/* ---------- Tab: Buat Bill ---------- */
function MakeBill({ catalog, settings, bills, setBills }) {
  const [d, setD] = useLS('mn_draft', emptyDraft())
  const [man, setMan] = useState({ name: '', price: '' })
  const [saved, setSaved] = useState(null)
  const up = (p) => setD((x) => ({ ...x, ...p }))
  const add = (c) => setD((x) => {
    const f = x.items.find((i) => i.id === c.id)
    return { ...x, items: f ? x.items.map((i) => (i.id === c.id ? { ...i, qty: i.qty + 1 } : i)) : [...x.items, { id: c.id, name: c.name, price: c.price, qty: 1 }] }
  })
  const qty = (id, n) => setD((x) => ({ ...x, items: x.items.map((i) => (i.id === id ? { ...i, qty: i.qty + n } : i)).filter((i) => i.qty > 0) }))
  const del = (id) => setD((x) => ({ ...x, items: x.items.filter((i) => i.id !== id) }))
  const addMan = () => {
    if (!man.name || !Number(man.price)) return
    setD((x) => ({ ...x, items: [...x.items, { id: uid(), name: man.name, price: Number(man.price), qty: 1 }] }))
    setMan({ name: '', price: '' })
  }
  const save = () => {
    if (!d.items.length) return
    const b = { ...d, id: uid(), total: calc(d.items, d.disc).total, createdAt: Date.now(), expiresAt: Date.now() + d.days * DAY }
    setBills([b, ...bills])
    setSaved(b)
    setD(emptyDraft())
  }
  const link = saved && linkOf(saved, settings)
  const copy = (t) => navigator.clipboard?.writeText(t)

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-4">
        <div className={`${card} space-y-2`}>
          <h3 className="font-semibold">Data Tamu</h3>
          <input className={inp} placeholder="Nama tamu" value={d.guest} onChange={(e) => up({ guest: e.target.value })} />
          <input className={inp} placeholder="No. WhatsApp tamu (08xx...)" value={d.wa} onChange={(e) => up({ wa: e.target.value })} />
          <label className="text-xs text-gray-500">Tanggal & jam</label>
          <input type="datetime-local" className={inp} value={d.date} onChange={(e) => up({ date: e.target.value })} />
        </div>
        <div className={card}>
          <h3 className="mb-2 font-semibold">Pilih Layanan</h3>
          <div className="flex flex-wrap gap-2">
            {catalog.map((c) => (
              <button key={c.id} onClick={() => add(c)} className="rounded-full border border-pink-200 bg-blush px-3 py-1.5 text-xs hover:bg-pink-100">
                {c.name} • {rp(c.price)}
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input className={inp} placeholder="Item custom" value={man.name} onChange={(e) => setMan({ ...man, name: e.target.value })} />
            <input className={`${inp} w-32`} type="number" placeholder="Harga" value={man.price} onChange={(e) => setMan({ ...man, price: e.target.value })} />
            <button className={btn} onClick={addMan}><Plus size={16} /></button>
          </div>
          <div className="mt-3 space-y-2">
            {d.items.map((i) => (
              <div key={i.id} className="flex items-center justify-between gap-2 text-sm">
                <span className="flex-1">{i.name}</span>
                <button className={btn2} onClick={() => qty(i.id, -1)}><Minus size={12} /></button>
                <span className="w-5 text-center">{i.qty}</span>
                <button className={btn2} onClick={() => qty(i.id, 1)}><Plus size={12} /></button>
                <button className="text-red-400" onClick={() => del(i.id)}><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        </div>
        <div className={`${card} grid grid-cols-2 gap-2`}>
          <div>
            <label className="text-xs text-gray-500">Diskon</label>
            <div className="flex gap-1">
              <select className={`${inp} w-20`} value={d.disc.t} onChange={(e) => up({ disc: { ...d.disc, t: e.target.value } })}><option>Rp</option><option>%</option></select>
              <input className={inp} type="number" min="0" value={d.disc.v} onChange={(e) => up({ disc: { ...d.disc, v: e.target.value } })} />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500">Masa aktif bill</label>
            <select className={inp} value={d.days} onChange={(e) => up({ days: Number(e.target.value) })}>
              {[1, 3, 7, 14, 30].map((n) => <option key={n} value={n}>{n} hari</option>)}
            </select>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={btn2} onClick={() => window.print()}><Printer size={16} /> Cetak Bill</button>
          <button className={btn} disabled={!d.items.length} onClick={save}><Share2 size={16} /> Simpan & Buat Link Share</button>
        </div>
        {saved && (
          <div className={`${card} space-y-2`}>
            <p className="text-sm font-semibold text-green-600">Bill tersimpan ✔ (aktif {saved.days} hari)</p>
            <input readOnly className={inp} value={link} onFocus={(e) => e.target.select()} />
            <div className="flex flex-wrap gap-2">
              <button className={btn2} onClick={() => copy(link)}><Copy size={16} /> Copy Link</button>
              <a className={btn} target="_blank" rel="noreferrer"
                href={`https://wa.me/${waNum(saved.wa)}?text=${encodeURIComponent(`Halo ${saved.guest || 'Kak'}, ini bill MeiyoNails kamu: ${link}`)}`}>
                <MessageCircle size={16} /> Buka WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
      <div className="lg:sticky lg:top-4 lg:self-start">
        <p className="mb-2 text-xs text-gray-500">Live Preview</p>
        <Bill b={d} s={settings} id="print-area" />
      </div>
    </div>
  )
}

/* ---------- Tab: Katalog ---------- */
function Catalog({ catalog, setCatalog }) {
  const [f, setF] = useState({ id: '', name: '', price: '' })
  const submit = () => {
    if (!f.name || !Number(f.price)) return
    const row = { id: f.id || uid(), name: f.name, price: Number(f.price) }
    setCatalog(f.id ? catalog.map((c) => (c.id === f.id ? row : c)) : [...catalog, row])
    setF({ id: '', name: '', price: '' })
  }
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className={`${card} flex flex-wrap gap-2`}>
        <input className={`${inp} flex-1`} placeholder="Nama layanan" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input className={`${inp} w-36`} type="number" placeholder="Harga" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />
        <button className={btn} onClick={submit}>{f.id ? 'Update' : <><Plus size={16} /> Tambah</>}</button>
        {f.id && <button className={btn2} onClick={() => setF({ id: '', name: '', price: '' })}><X size={16} /></button>}
      </div>
      <div className={`${card} divide-y divide-pink-100`}>
        {catalog.map((c) => (
          <div key={c.id} className="flex items-center justify-between py-2 text-sm">
            <span>{c.name}</span>
            <span className="flex items-center gap-3">
              <b className="text-rose">{rp(c.price)}</b>
              <button onClick={() => setF({ id: c.id, name: c.name, price: String(c.price) })}><Pencil size={16} /></button>
              <button className="text-red-400" onClick={() => setCatalog(catalog.filter((x) => x.id !== c.id))}><Trash2 size={16} /></button>
            </span>
          </div>
        ))}
        {!catalog.length && <p className="py-4 text-center text-sm text-gray-400">Belum ada layanan</p>}
      </div>
    </div>
  )
}

/* ---------- Tab: Laporan ---------- */
function Report({ bills, setBills, settings }) {
  const [mode, setMode] = useState('d')
  const [view, setView] = useState(null)
  const today = nowLocal().slice(0, 10)
  const month = today.slice(0, 7)
  const sum = (arr) => arr.reduce((a, b) => a + b.total, 0)
  const data = useMemo(() => {
    const m = {}
    bills.forEach((x) => { const k = mode === 'd' ? x.date.slice(0, 10) : x.date.slice(0, 7); m[k] = (m[k] || 0) + x.total })
    return Object.keys(m).sort().slice(mode === 'd' ? -14 : -12).map((k) => ({ k, v: m[k] }))
  }, [bills, mode])
  const sorted = [...bills].sort((a, b) => b.createdAt - a.createdAt)

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        {[['Omzet Hari Ini', rp(sum(bills.filter((b) => b.date.startsWith(today))))], ['Omzet Bulan Ini', rp(sum(bills.filter((b) => b.date.startsWith(month))))], ['Total Transaksi', bills.length]].map(([t, v]) => (
          <div key={t} className={card}><p className="text-xs text-gray-500">{t}</p><p className="text-xl font-bold text-rose">{v}</p></div>
        ))}
      </div>
      <div className={card}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold">Grafik Penjualan</h3>
          <div className="flex gap-1">
            <button className={mode === 'd' ? btn : btn2} onClick={() => setMode('d')}>Harian</button>
            <button className={mode === 'm' ? btn : btn2} onClick={() => setMode('m')}>Bulanan</button>
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f5d5de" />
              <XAxis dataKey="k" fontSize={11} />
              <YAxis fontSize={11} tickFormatter={(v) => (v >= 1000 ? v / 1000 + 'k' : v)} />
              <Tooltip formatter={(v) => rp(v)} />
              <Bar dataKey="v" name="Omzet" fill="#D46A84" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className={card}>
        <h3 className="mb-2 font-semibold">Riwayat Bill</h3>
        <div className="divide-y divide-pink-100">
          {sorted.map((b) => {
            const st = status(b.expiresAt)
            return (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <div>
                  <p className="font-medium">{b.guest || 'Tanpa nama'} • {rp(b.total)}</p>
                  <p className="text-xs text-gray-500">{fmtDate(b.date)} • <span className={st.active ? 'text-green-600' : 'text-red-500'}>{st.active ? `Aktif (${st.days} hr)` : 'Expired'}</span></p>
                </div>
                <div className="flex gap-1">
                  {st.active && <button className={btn2} onClick={() => navigator.clipboard?.writeText(linkOf(b, settings))}><Copy size={14} /></button>}
                  <button className={btn2} onClick={() => setView(b)}><Printer size={14} /></button>
                  <button className={btn2} onClick={() => confirm('Hapus bill ini?') && setBills(bills.filter((x) => x.id !== b.id))}><Trash2 size={14} /></button>
                </div>
              </div>
            )
          })}
          {!bills.length && <p className="py-4 text-center text-sm text-gray-400">Belum ada bill tersimpan</p>}
        </div>
      </div>
      {view && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-auto bg-black/40 p-4">
          <div className="w-full max-w-md">
            <div className="mb-2 flex gap-2">
              <button className={btn} onClick={() => window.print()}><Printer size={16} /> Cetak</button>
              <button className={btn2 + ' bg-white'} onClick={() => setView(null)}><X size={16} /> Tutup</button>
            </div>
            <Bill b={view} s={settings} id="print-area" />
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------- Tab: Pengaturan ---------- */
function Setting({ settings, setSettings }) {
  const up = (p) => setSettings({ ...settings, ...p })
  const onFile = (e) => {
  const f = e.target.files?.[0]
  if (!f) return
  const r = new FileReader()
  r.onload = async () => { const logo = String(r.result); up({ logo, thumb: await makeThumb(logo) }) }
  r.readAsDataURL(f)
  {settings.logo && <button className={btn2} onClick={() => up({ logo: '', thumb: '' })}>Hapus logo</button>}
}
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className={`${card} space-y-3`}>
        <h3 className="font-semibold">Logo</h3>
        <input type="file" accept="image/*" onChange={onFile} className="text-sm" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={settings.showLogo} onChange={(e) => up({ showLogo: e.target.checked })} /> Tampilkan logo di bill</label>
        <label className="text-xs text-gray-500">Ukuran logo: {settings.logoSize}px</label>
        <input type="range" min="32" max="160" value={settings.logoSize} onChange={(e) => up({ logoSize: Number(e.target.value) })} className="w-full accent-rose" />
        {settings.logo && <button className={btn2} onClick={() => up({ logo: '' })}>Hapus logo</button>}
        <h3 className="pt-2 font-semibold">Template Bill</h3>
        <textarea rows={3} className={inp} placeholder="Alamat owner" value={settings.address} onChange={(e) => up({ address: e.target.value })} />
        <input className={inp} placeholder="No. Telp/WA owner" value={settings.phone} onChange={(e) => up({ phone: e.target.value })} />
        <textarea rows={3} className={inp} placeholder="Ucapan terima kasih" value={settings.thanks} onChange={(e) => up({ thanks: e.target.value })} />
      </div>
      <div><p className="mb-2 text-xs text-gray-500">Preview</p><Bill b={{ guest: 'Contoh Tamu', wa: '0812xxxx', date: nowLocal(), items: [{ id: 'x', name: 'Gel Polish', price: 100000, qty: 1 }], disc: { t: 'Rp', v: 0 } }} s={settings} /></div>
    </div>
  )
}

/* ---------- App ---------- */
export default function App() {
  const [tab, setTab] = useState('bill')
  const [catalog, setCatalog] = useLS('mn_cat', DEF_CAT)
  const [bills, setBills] = useLS('mn_bills', [])
  const [settings, setSettings] = useLS('mn_set', DEF_SET)
  const s = { ...DEF_SET, ...settings }

  const [shared] = useState(() => {
    if (!location.hash.startsWith('#/b/')) return null
    try { return dec(location.hash.slice(4)) } catch { return null }
  })
  useEffect(() => {
  if (settings.logo && !settings.thumb) makeThumb(settings.logo).then((t) => t && setSettings((x) => ({ ...x, thumb: t })))
  }, [settings.logo, settings.thumb])
  if (shared) return <Viewer data={shared} />

  const tabs = [['bill', 'Buat Bill', Receipt], ['cat', 'Katalog', Sparkles], ['rep', 'Laporan', BarChart3], ['set', 'Pengaturan', Settings]]
  return (
    <div className="mx-auto max-w-6xl p-3 sm:p-5">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-rose">💅 MeiyoNails</h1>
        <nav className="flex flex-wrap gap-1 rounded-2xl bg-white p-1 shadow-sm">
          {tabs.map(([k, l, Icon]) => (
            <button key={k} onClick={() => setTab(k)} className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium ${tab === k ? 'bg-rose text-white' : 'text-ink hover:bg-pink-50'}`}>
              <Icon size={16} /> {l}
            </button>
          ))}
        </nav>
      </header>
      {tab === 'bill' && <MakeBill catalog={catalog} settings={s} bills={bills} setBills={setBills} />}
      {tab === 'cat' && <Catalog catalog={catalog} setCatalog={setCatalog} />}
      {tab === 'rep' && <Report bills={bills} setBills={setBills} settings={s} />}
      {tab === 'set' && <Setting settings={s} setSettings={setSettings} />}
    </div>
  )
}