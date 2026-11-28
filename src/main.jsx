import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Download, Printer, X } from 'lucide-react'
import { toPng } from 'html-to-image'
import './fonts.js'
import './index.css'
import { Bill, DEF_SET, btn, btn2 } from './shared.jsx'

function Viewer() {
  const code = location.pathname.split('/')[2] || ''
  const [d, setD] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [img, setImg] = useState('')

  useEffect(() => {
    if (!code) return
    fetch('/api/bill?c=' + encodeURIComponent(code))
      .then((r) => {
        if (r.status === 404) throw new Error('Bill tidak ditemukan.')
        if (!r.ok) throw new Error('Gagal memuat bill.')
        return r.json()
      })
      .then(setD)
      .catch((e) => setErr(e.message))
  }, [code])

  const saveImg = async () => {
    setBusy(true)
    let url = ''
    const node = document.getElementById('print-area')
    const opt = { pixelRatio: 3, backgroundColor: '#ffffff' }
    try {
      await document.fonts.ready
      await toPng(node, opt) // pemanasan (perlu untuk Safari iOS)
      url = await toPng(node, opt)
    } catch {
      try { url = await toPng(node, { ...opt, skipFonts: true }) } catch { /* gagal */ }
    }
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

  if (!code) return <p className="p-10 text-center text-xl font-bold text-rose">💅 MeiyoNails</p>
  if (err) return <p className="p-10 text-center text-sm text-gray-500">{err}</p>
  if (!d) return <p className="p-10 text-center text-sm text-gray-400">Memuat...</p>

  return (
    <div className="mx-auto max-w-md p-4">
      <div className={`mb-3 rounded-xl p-3 text-center text-sm font-semibold ${d.expired ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>
        {d.expired ? 'Bill ini sudah Expired' : `Bill aktif • sisa ${d.daysLeft} hari`}
      </div>
      {d.expired ? (
        <p className="text-center text-sm text-gray-500">Hubungi MeiyoNails untuk bill terbaru.</p>
      ) : (
        <>
          <Bill b={d.bill} s={{ ...DEF_SET, ...d.settings }} id="print-area" />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button className={btn} disabled={busy} onClick={saveImg}><Download size={16} /> {busy ? 'Memproses...' : 'Simpan Foto'}</button>
            <button className={btn2} onClick={() => window.print()}><Printer size={16} /> Cetak</button>
          </div>
        </>
      )}
      {img && (
        <div className="fixed inset-0 z-50 flex flex-col items-center overflow-auto bg-black/70 p-4">
          <p className="mb-2 text-center text-sm text-white">Tekan lama gambar → “Simpan ke Foto”</p>
          <img src={img} alt="Bill MeiyoNails" className="w-full max-w-md rounded-xl" />
          <button className={`${btn2} mt-3 bg-white`} onClick={() => setImg('')}><X size={16} /> Tutup</button>
        </div>
      )}
    </div>
  )
}

createRoot(document.getElementById('root')).render(<Viewer />)