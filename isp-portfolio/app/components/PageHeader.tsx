import { useEffect, useRef, type RefObject } from 'react'
import { Link } from 'react-router'
import { NodeMesh } from './NodeMesh'
import './PageHeader.css'

type Props = {
  title: string
  description?: string
  /** Label remah roti terakhir bila berbeda dari judul; null = tanpa remah roti */
  crumb?: string | null
}

/**
 * Pita judul halaman dalam (padanan "page title area" Jagonet). Latar gelap
 * agar header transparan berlogo putih terbaca; teks masuk berurutan seperti
 * teks hero CMS-portfolio (animasi CSS, tidak menunggu JavaScript).
 *
 * Hiasan: jaring simpul dengan pulsa estafet magenta (NodeMesh), jelas di kanan
 * dekat cahaya magenta dan memudar ke kiri. Parallax (hanya ≥768px): teks naik
 * lebih lambat dari scroll lalu memudar.
 */
export function PageHeader({ title, description, crumb = title }: Props) {
  const ref = useRef<HTMLElement>(null)
  useParallax(ref)

  return (
    <section ref={ref} className="page-header">
      <NodeMesh />
      <div className="container page-header__inner">
        {crumb !== null && (
          <nav aria-label="Remah roti" className="page-header__crumbs">
            <ol>
              <li>
                <Link to="/">Beranda</Link>
              </li>
              <li aria-current="page">{crumb}</li>
            </ol>
          </nav>
        )}
        <h1 className="page-header__title">{title}</h1>
        {description && <p className="page-header__desc">{description}</p>}
      </div>
    </section>
  )
}

/** Parallax hanya di layar ≥768px dan bila pengguna tidak memilih "kurangi gerakan". */
const PARALLAX_MEDIA = '(min-width: 768px) and (prefers-reduced-motion: no-preference)'

const PARALLAX_PROPS = ['--parallax-shift', '--parallax-progress']

/**
 * Kemajuan scroll melewati tinggi header (0 → 1) diterjemahkan ke geser/pudar
 * teks lewat CSS variable. Lenis menggulir window per frame, jadi event scroll
 * biasa sudah sinkron dengan smooth scroll. Dipasang/dilepas mengikuti
 * PARALLAX_MEDIA (mis. tablet diputar).
 */
function useParallax(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const media = window.matchMedia(PARALLAX_MEDIA)
    let teardown: (() => void) | undefined

    const setup = () => {
      let frame = 0
      const update = () => {
        frame = 0
        const height = el.offsetHeight
        const scrolled = Math.min(Math.max(window.scrollY, 0), height)
        el.style.setProperty('--parallax-shift', `${(scrolled * 0.35).toFixed(1)}px`)
        el.style.setProperty('--parallax-progress', (scrolled / height).toFixed(3))
      }
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(update)
      }

      update()
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', schedule)
      return () => {
        cancelAnimationFrame(frame)
        window.removeEventListener('scroll', schedule)
        window.removeEventListener('resize', schedule)
        PARALLAX_PROPS.forEach((p) => el.style.removeProperty(p))
      }
    }

    const sync = () => {
      teardown?.()
      teardown = media.matches ? setup() : undefined
    }

    sync()
    media.addEventListener('change', sync)
    return () => {
      media.removeEventListener('change', sync)
      teardown?.()
    }
  }, [ref])
}
