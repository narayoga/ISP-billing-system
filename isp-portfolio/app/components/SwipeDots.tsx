import { useEffect, useRef, useState } from 'react'
import './SwipeDots.css'

type Props = {
  /** Jumlah item di baris geser */
  count: number
  /** Nama item untuk pembaca layar, mis. "Paket" */
  label: string
}

/** Item urut posisi tampil (CSS `order` bisa berbeda dari urutan DOM). */
const visualItems = (row: HTMLElement) =>
  ([...row.children] as HTMLElement[]).sort((a, b) => a.offsetLeft - b.offsetLeft)

/**
 * Titik posisi untuk baris geser horizontal `.swipe-row` (scroll-snap bawaan
 * peramban, tanpa pustaka carousel). Dipasang tepat SESUDAH elemen `.swipe-row`;
 * baris dicari lewat `previousElementSibling`. Hanya tampil di ponsel (SwipeDots.css).
 */
export function SwipeDots({ count, label }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const row = ref.current?.previousElementSibling as HTMLElement | null
    if (!row) return
    let frame = 0
    const update = () => {
      frame = 0
      const center = row.scrollLeft + row.clientWidth / 2
      let best = 0
      let distance = Infinity
      visualItems(row).forEach((item, i) => {
        const d = Math.abs(item.offsetLeft + item.offsetWidth / 2 - center)
        if (d < distance) {
          distance = d
          best = i
        }
      })
      setActive(best)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    row.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      row.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  function go(i: number) {
    const row = ref.current?.previousElementSibling as HTMLElement | null
    const item = row && visualItems(row)[i]
    if (!row || !item) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <div ref={ref} className="swipe-dots" role="group" aria-label={`Pilih ${label.toLowerCase()}`}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`${label} ${i + 1} dari ${count}`}
          aria-current={i === active || undefined}
          onClick={() => go(i)}
        />
      ))}
    </div>
  )
}
