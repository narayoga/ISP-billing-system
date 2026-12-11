import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './AnimatedWord.css'

/**
 * Kata yang berganti tiap 3 detik, dari CMS-portfolio (Home.jsx AnimatedWord).
 * Pembaca layar mendapat daftar lengkap sekali; versi berganti disembunyikan
 * agar tidak dibacakan berulang.
 *
 * Lebar kotak kata dianimasikan: semua kata diukur sekali (elemen pengukur
 * tersembunyi, diukur ulang saat font selesai dimuat atau layar diubah), dan
 * saat kata lama memudar keluar, lebarnya bergeser mulus ke lebar kata
 * berikutnya — teks di sekitarnya (mis. "Internet" pada judul rata tengah)
 * ikut bergeser halus, tidak melompat.
 */
export function AnimatedWord({ words }: { words: string[] }) {
  const [index, setIndex] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [widths, setWidths] = useState<number[]>([])
  const measureRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const measure = () => {
      const el = measureRef.current
      if (el) setWidths([...el.children].map((c) => c.getBoundingClientRect().width))
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [words])

  useEffect(() => {
    if (words.length < 2) return
    let swap: number | undefined
    const id = window.setInterval(() => {
      setLeaving(true)
      swap = window.setTimeout(() => {
        setIndex((i) => (i + 1) % words.length)
        setLeaving(false)
      }, 400)
    }, 3000)
    return () => {
      window.clearInterval(id)
      window.clearTimeout(swap)
    }
  }, [words.length])

  // Saat kata lama keluar, kotak sudah melebar/menyempit ke ukuran kata berikutnya.
  const target = leaving ? (index + 1) % words.length : index
  const width = widths[target]

  return (
    <>
      <span className="sr-only">{words.join(', ')}</span>
      <span className="animated-word" style={width ? ({ width: `${width}px` } as CSSProperties) : undefined} aria-hidden="true">
        <span className={`animated-word__text ${leaving ? 'is-leaving' : 'is-entering'}`}>{words[index]}</span>
        <span ref={measureRef} className="animated-word__measure">
          {words.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </span>
      </span>
    </>
  )
}
