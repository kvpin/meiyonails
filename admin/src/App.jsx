import { useState, useEffect, useMemo } from 'react'
import { Receipt, Sparkles, BarChart3, Settings as Cog, Plus, Minus, Trash2, Printer, Share2, Copy, MessageCircle, Pencil, X, LogOut } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Bill, rp, nowLocal, uid, fmtDate, calc, DAY, DEF_SET, inp, btn, btn2, card } from '../../src/shared.jsx'

const TK = 'mn_token'
async function api(path, method = 'GET', body) {
  const r = await fetch('/api/' + path, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (localStorage.getItem(TK) || '') },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (r.status === 401 && path !== 'login') { localStorage.removeItem(TK); location.reload() }
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error || 'Terjadi kesalahan')
  return j
}

function useLS(k, init) {
  const [v, s] = useState(() => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : init } catch { return init } })
  useEffect(() => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* quota */ } }, [k, v])
  return [v, s]
}

const status = (exp) => { const l = exp - Date.now(); return l <= 0 ? { active: false, days: 0 } : { active: true, days: Math.ceil(l / DAY) } }
const waNum = (n) => { const d = (n || '').replace(/\D/g, ''); return d.startsWith('0') ? '62' + d.slice(1) : d }
const linkOf = (b) => `${location.origin}/b/${b.code}`
const emptyDraft = () => ({ guest: '', wa: '', date: nowLocal(), items: [], disc: { t: 'Rp', v: 0 }, days: 7 })
const DEF_CAT = [
  { id: 'c1', name: 'Gel Polish', price: 100000 },
  { id: 'c2', name: 'Nail Extension', price: 250000 },
  { id: 'c3', name: '3D Nail Art', price: 150000 },
  { id: 'c4', name: 'Remove Gel', price: 50000 },
]
const resizeImg = (file) => new Promise((res) => {
  const r = new FileReader()
  r.onload = () => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, 400 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      res(c.toDataURL('image/png'))
    }
    img.src = String(r.result)
  }
  r.readAsDataURL(file)
})

/* ---------- Login ---------- */
function Login({ onOk }) {
  const [f, setF] = useState({ email: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    try { const j = await api('login', 'POST', f); localStorage.setItem(TK, j.token); onOk() } catch (x) { setErr(x.message) }
    setBusy(false)
  }
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={go} className={`${card} w-full max-w-sm space-y-3`}>
        <h1 className="text-center text-2xl font-bold text-rose">💅 MeiyoNails Admin</h1>
        <input className={inp} type="email" placeholder="Email" autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input className={inp} type="password" placeholder="Password" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        {err && <p className="text-center text-sm text-red-500">{err}</p>}
        <button className={`${btn} w-full`} disabled={busy}>{busy ? 'Masuk...' : 'Masuk'}</button>
      </form>
    </div>
  )
}

/* ---------- Buat Bill ---------- */
function MakeBill({ catalog, settings, bills, setBills }) {
  const [d, setD] = useLS('mn_draft', emptyDraft())
  const [man, setMan] = useState({ name: '', price: '' })
  const [saved, setSaved] = useState(null)
  const [busy, setBusy] = useState(false)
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
  const save = async () => {
    if (!d.items.length) return
    setBusy(true)
    try {
      const { bill } = await api('bills', 'POST', { bill: d })
      setBills([bill, ...bills]); setSaved(bill); setD(emptyDraft())
    } catch (e) { alert('Gagal menyimpan: ' + e.message) }
    setBusy(false)
  }
  const link = saved && linkOf(saved)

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
              <button key={c.id} onClick={() => add(c)} className="rounded-full border border-pink-200 bg-blush px-3 py-1.5 text-xs hover:bg-pink-100">{c.name} • {rp(c.price)}</button>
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
          <button className={btn} disabled={!d.items.length || busy} onClick={save}><Share2 size={16} /> {busy ? 'Menyimpan...' : 'Simpan & Buat Link Share'}</button>
        </div>
        {saved && (
          <div className={`${card} space-y-2`}>
            <p className="text-sm font-semibold text-green-600">Bill tersimpan ✔ (aktif {saved.days} hari)</p>
            <input readOnly className={inp} value={link} onFocus={(e) => e.target.select()} />
            <div className="flex flex-wrap gap-2">
              <button className={btn2} onClick={() => navigator.clipboard?.writeText(link)}><Copy size={16} /> Copy Link</button>
              <a className={btn} target="_blank" rel="noreferrer" href={`https://wa.me/${waNum(saved.wa)}?text=${encodeURIComponent(`Halo ${saved.guest || 'Kak'}, ini bill MeiyoNails kamu: ${link}`)}`}>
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

/* ---------- Katalog ---------- */
function Catalog({ catalog, saveCatalog }) {
  const [f, setF] = useState({ id: '', name: '', price: '' })
  const reset = () => setF({ id: '', name: '', price: '' })
  const submit = () => {
    if (!f.name || !Number(f.price)) return
    const row = { id: f.id || uid(), name: f.name, price: Number(f.price) }
    saveCatalog(f.id ? catalog.map((c) => (c.id === f.id ? row : c)) : [...catalog, row])
    reset()
  }
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className={`${card} flex flex-wrap gap-2`}>
        <input className={`${inp} flex-1`} placeholder="Nama layanan" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input className={`${inp} w-36`} type="number" placeholder="Harga" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />
        <button className={btn} onClick={submit}>{f.id ? 'Update' : <><Plus size={16} /> Tambah</>}</button>
        {f.id && <button className={btn2} onClick={reset}><X size={16} /></button>}
      </div>
      <div className={`${card} divide-y divide-pink-100`}>
        {catalog.map((c) => (
          <div key={c.id} className="flex items-center justify-between py-2 text-sm">
            <span>{c.name}</span>
            <span className="flex items-center gap-3">
              <b className="text-rose">{rp(c.price)}</b>
              <button onClick={() => setF({ id: c.id, name: c.name, price: String(c.price) })}><Pencil size={16} /></button>
              <button className="text-red-400" onClick={() => saveCatalog(catalog.filter((x) => x.id !== c.id))}><Trash2 size={16} /></button>
            </span>
          </div>
        ))}
        {!catalog.length && <p className="py-4 text-center text-sm text-gray-400">Belum ada layanan</p>}
      </div>
    </div>
  )
}

/* ---------- Laporan ---------- */
function Report({ bills, setBills, settings }) {
  const [mode, setMode] = useState('d')
  const [view, setView] = useState(null)
  const today = nowLocal().slice(0, 10)
  const month = today.slice(0, 7)
  const sum = (a) => a.reduce((t, b) => t + b.total, 0)
  const data = useMemo(() => {
    const m = {}
    bills.forEach((x) => { const k = mode === 'd' ? x.date.slice(0, 10) : x.date.slice(0, 7); m[k] = (m[k] || 0) + x.total })
    return Object.keys(m).sort().slice(mode === 'd' ? -14 : -12).map((k) => ({ k, v: m[k] }))
  }, [bills, mode])
  const remove = async (b) => {
    if (!confirm('Hapus bill ini?')) return
    try { await api('bills?code=' + b.code, 'DELETE'); setBills(bills.filter((x) => x.code !== b.code)) } catch (e) { alert(e.message) }
  }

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
          {bills.map((b) => {
            const st = status(b.expiresAt)
            return (
              <div key={b.code} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <div>
                  <p className="font-medium">{b.guest || 'Tanpa nama'} • {rp(b.total)}</p>
                  <p className="text-xs text-gray-500">{fmtDate(b.date)} • <span className={st.active ? 'text-green-600' : 'text-red-500'}>{st.active ? `Aktif (${st.days} hr)` : 'Expired'}</span></p>
                </div>
                <div className="flex gap-1">
                  {st.active && <button className={btn2} onClick={() => navigator.clipboard?.writeText(linkOf(b))}><Copy size={14} /></button>}
                  <button className={btn2} onClick={() => setView(b)}><Printer size={14} /></button>
                  <button className={btn2} onClick={() => remove(b)}><Trash2 size={14} /></button>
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
              <button className={`${btn2} bg-white`} onClick={() => setView(null)}><X size={16} /> Tutup</button>
            </div>
            <Bill b={view} s={settings} id="print-area" />
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------- Pengaturan ---------- */
function Setting({ settings, setSettings }) {
  const [s, setS] = useState(settings)
  const [busy, setBusy] = useState(false)
  const up = (p) => setS((x) => ({ ...x, ...p }))
  const onFile = async (e) => { const f = e.target.files?.[0]; if (f) up({ logo: await resizeImg(f) }) }
  const save = async () => {
    setBusy(true)
    try { await api('config', 'PUT', { settings: s }); setSettings(s); alert('Pengaturan tersimpan ✔') } catch (e) { alert('Gagal: ' + e.message) }
    setBusy(false)
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className={`${card} space-y-3`}>
        <h3 className="font-semibold">Logo</h3>
        <input type="file" accept="image/*" onChange={onFile} className="text-sm" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.showLogo} onChange={(e) => up({ showLogo: e.target.checked })} /> Tampilkan logo di bill</label>
        <label className="text-xs text-gray-500">Ukuran logo: {s.logoSize}px</label>
        <input type="range" min="32" max="160" value={s.logoSize} onChange={(e) => up({ logoSize: Number(e.target.value) })} className="w-full accent-rose" />
        {s.logo && <button className={btn2} onClick={() => up({ logo: '' })}>Hapus logo</button>}
        <h3 className="pt-2 font-semibold">Template Bill</h3>
        <textarea rows={3} className={inp} placeholder="Alamat owner" value={s.address} onChange={(e) => up({ address: e.target.value })} />
        <input className={inp} placeholder="No. Telp/WA owner" value={s.phone} onChange={(e) => up({ phone: e.target.value })} />
        <textarea rows={3} className={inp} placeholder="Ucapan terima kasih" value={s.thanks} onChange={(e) => up({ thanks: e.target.value })} />
        <button className={`${btn} w-full`} disabled={busy} onClick={save}>{busy ? 'Menyimpan...' : 'Simpan Pengaturan'}</button>
      </div>
      <div>
        <p className="mb-2 text-xs text-gray-500">Preview</p>
        <Bill b={{ guest: 'Contoh Tamu', wa: '0812xxxx', date: nowLocal(), items: [{ id: 'x', name: 'Gel Polish', price: 100000, qty: 1 }], disc: { t: 'Rp', v: 0 } }} s={s} />
      </div>
    </div>
  )
}

/* ---------- App ---------- */
export default function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem(TK))
  const [tab, setTab] = useState('bill')
  const [catalog, setCatalog] = useState(DEF_CAT)
  const [bills, setBills] = useState([])
  const [settings, setSettings] = useState(DEF_SET)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!authed) return
    setLoading(true)
    api('data')
      .then((d) => { if (d.catalog) setCatalog(d.catalog); setBills(d.bills || []); setSettings({ ...DEF_SET, ...d.settings }) })
      .catch((e) => alert(e.message))
      .finally(() => setLoading(false))
  }, [authed])

  const saveCatalog = async (list) => {
    setCatalog(list)
    try { await api('config', 'PUT', { catalog: list }) } catch (e) { alert('Gagal menyimpan: ' + e.message) }
  }
  const logout = () => { localStorage.removeItem(TK); setAuthed(false) }

  if (!authed) return <Login onOk={() => setAuthed(true)} />

  const tabs = [['bill', 'Buat Bill', Receipt], ['cat', 'Katalog', Sparkles], ['rep', 'Laporan', BarChart3], ['set', 'Pengaturan', Cog]]
  return (
    <div className="mx-auto max-w-6xl p-3 sm:p-5">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-rose">💅 MeiyoNails</h1>
        <nav className="flex flex-wrap items-center gap-1 rounded-2xl bg-white p-1 shadow-sm">
          {tabs.map(([k, l, Icon]) => (
            <button key={k} onClick={() => setTab(k)} className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium ${tab === k ? 'bg-rose text-white' : 'text-ink hover:bg-pink-50'}`}>
              <Icon size={16} /> {l}
            </button>
          ))}
          <button onClick={logout} className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-gray-500 hover:bg-pink-50"><LogOut size={16} /> Keluar</button>
        </nav>
      </header>
      {loading && <p className="mb-3 text-center text-sm text-gray-400">Memuat data...</p>}
      {tab === 'bill' && <MakeBill catalog={catalog} settings={settings} bills={bills} setBills={setBills} />}
      {tab === 'cat' && <Catalog catalog={catalog} saveCatalog={saveCatalog} />}
      {tab === 'rep' && <Report bills={bills} setBills={setBills} settings={settings} />}
      {tab === 'set' && <Setting settings={settings} setSettings={setSettings} />}
    </div>
  )
}