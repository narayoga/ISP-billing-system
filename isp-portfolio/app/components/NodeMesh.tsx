import type { CSSProperties } from 'react'
import './NodeMesh.css'

// Jaring simpul untuk latar page header (koordinat viewBox 1200 × 340). Simpul
// rapat di kanan (dekat cahaya magenta) dan merenggang ke kiri; NodeMesh.css
// memudarkan seluruh jaring ke arah kiri agar area judul tetap bersih.
const NODES: [number, number][] = [
  [1150, 40], [1060, 90], [1170, 150], [980, 40], [1090, 210], [1180, 290], //  0–5
  [960, 160], [880, 95], [1010, 280], [860, 230], [780, 40], [760, 170], //    6–11
  [680, 110], [700, 280], [600, 60], [580, 200], [500, 130], [480, 290], //   12–17
  [400, 50], [380, 210], [300, 120], [220, 260], [180, 60], [100, 180], //    18–23
]

const EDGES: [number, number][] = [
  [0, 1], [0, 3], [1, 2], [1, 3], [1, 6], [2, 4], [2, 5], [4, 5], [4, 6], [4, 8],
  [5, 8], [3, 7], [6, 7], [6, 9], [8, 9], [7, 10], [7, 11], [9, 11], [9, 13], [10, 12],
  [11, 12], [11, 13], [12, 14], [12, 15], [13, 15], [14, 16], [15, 16], [15, 17], [14, 18], [16, 19],
  [17, 19], [18, 20], [19, 20], [19, 21], [20, 22], [20, 23], [21, 23], [22, 23],
]

/** Jalur estafet: dari dekat cahaya magenta (kanan) merambat ke kiri lewat sisi jaring. */
const ROUTES: number[][] = [
  [0, 1, 6, 9, 13, 15, 17],
  [2, 4, 8, 9, 11, 12, 14, 18],
  [3, 7, 11, 15, 16, 19, 20, 23],
]

/** Satu putaran per jalur (detik); jalur berikutnya mulai dengan jeda STAGGER. */
const CYCLE = 6
const STAGGER = 2
/** Pulsa bergerak 0–70% putaran (lihat @keyframes nodeMeshRelay), sisanya jeda. */
const TRAVEL = 0.7
/** Panjang garis pulsa, dalam satuan pathLength = 100 */
const DASH = 8

const dist = (a: number, b: number) => Math.hypot(NODES[a][0] - NODES[b][0], NODES[a][1] - NODES[b][1])

/**
 * Untuk tiap simpul di jalur: kapan kepala pulsa tiba (detik sejak jalur mulai).
 * Offset garis bergerak linear dari DASH ke -100, jadi kepala di posisi p (0–100)
 * tiba pada p / (100 + DASH) × TRAVEL × CYCLE.
 */
function arrivals(route: number[]) {
  const total = route.slice(1).reduce((sum, n, i) => sum + dist(route[i], n), 0)
  let walked = 0
  return route.map((n, i) => {
    if (i > 0) walked += dist(route[i - 1], n)
    return { node: n, at: ((walked / total) * 100 * TRAVEL * CYCLE) / (100 + DASH) }
  })
}

// Simpul yang dilewati jalur menyala saat pulsa tiba (jalur pertama yang melewatinya).
const flashAt = new Map<number, number>()
ROUTES.forEach((route, r) =>
  arrivals(route).forEach(({ node, at }) => {
    if (!flashAt.has(node)) flashAt.set(node, r * STAGGER + at)
  }),
)

const edgesPath = EDGES.map(([a, b]) => `M${NODES[a].join(' ')}L${NODES[b].join(' ')}`).join('')

/**
 * "Estafet simpul": jaring simpul tipis dengan pulsa magenta yang merambat dari
 * simpul ke simpul; tiap simpul menyala saat pulsa tiba (motif jaring simpul
 * footer & logo Hex Rise). SVG statis + animasi CSS saja (stroke-dashoffset &
 * opacity) — tanpa JavaScript saat berjalan.
 */
export function NodeMesh() {
  return (
    <svg className="node-mesh" viewBox="0 0 1200 340" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
      <path className="node-mesh__edges" d={edgesPath} />
      {ROUTES.map((route, r) => (
        <path
          key={r}
          className="node-mesh__relay"
          d={`M${route.map((n) => NODES[n].join(' ')).join('L')}`}
          pathLength={100}
          style={{ '--delay': `${r * STAGGER}s` } as CSSProperties}
        />
      ))}
      {NODES.map(([x, y], i) => {
        const at = flashAt.get(i)
        return (
          <circle
            key={i}
            className={`node-mesh__node${at === undefined ? '' : ' node-mesh__node--relay'}`}
            cx={x}
            cy={y}
            r={3}
            style={at === undefined ? undefined : ({ '--delay': `${at.toFixed(2)}s` } as CSSProperties)}
          />
        )
      })}
    </svg>
  )
}
