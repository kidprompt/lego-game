import { useRef, useState } from 'react'
import './App.css'

const STUD = 30
const COLS = 20
const ROWS = 14

const COLORS = [
  { name: 'Red', hex: '#d3241e' },
  { name: 'Blue', hex: '#0d69b0' },
  { name: 'Yellow', hex: '#f5c800' },
  { name: 'Green', hex: '#3fa146' },
  { name: 'Orange', hex: '#ff8200' },
  { name: 'Purple', hex: '#7b3fa0' },
  { name: 'Black', hex: '#232323' },
  { name: 'White', hex: '#f4f4f4' },
  { name: 'Grey', hex: '#a3a2a4' },
  { name: 'Azure', hex: '#4cc9f0' },
]

const SIZES = [
  { w: 1, h: 1 },
  { w: 2, h: 1 },
  { w: 3, h: 1 },
  { w: 4, h: 1 },
  { w: 2, h: 2 },
  { w: 4, h: 2 },
]

function shade(hex, amount) {
  const num = parseInt(hex.slice(1), 16)
  const r = Math.min(255, Math.max(0, (num >> 16) + amount))
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount))
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount))
  return `rgb(${r}, ${g}, ${b})`
}

function Brick({ x, y, w, h, color, stud = STUD, ghost = false, invalid = false }) {
  const studs = []
  for (let i = 0; i < w * h; i++) studs.push(i)

  return (
    <div
      className={`brick${ghost ? ' brick--ghost' : ''}${invalid ? ' brick--invalid' : ''}`}
      style={{
        left: x * stud,
        top: y * stud,
        width: w * stud,
        height: h * stud,
        background: `linear-gradient(160deg, ${shade(color, 35)}, ${color} 45%, ${shade(color, -35)})`,
        gridTemplateColumns: `repeat(${w}, 1fr)`,
        gridTemplateRows: `repeat(${h}, 1fr)`,
      }}
    >
      {studs.map((i) => (
        <span
          key={i}
          className="stud"
          style={{
            background: `linear-gradient(160deg, ${shade(color, 45)}, ${color} 60%, ${shade(color, -20)})`,
          }}
        />
      ))}
    </div>
  )
}

function overlaps(x, y, w, h, brick) {
  return x < brick.x + brick.w && x + w > brick.x && y < brick.y + brick.h && y + h > brick.y
}

function brickAt(col, row, bricks) {
  return bricks.find((b) => col >= b.x && col < b.x + b.w && row >= b.y && row < b.y + b.h)
}

export default function App() {
  const [bricks, setBricks] = useState([])
  const [color, setColor] = useState(COLORS[0].hex)
  const [size, setSize] = useState(SIZES[4])
  const [hover, setHover] = useState(null)
  const nextId = useRef(1)

  function cellFromEvent(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    const col = Math.floor((e.clientX - rect.left) / STUD)
    const row = Math.floor((e.clientY - rect.top) / STUD)
    if (col < 0 || row < 0 || col >= COLS || row >= ROWS) return null
    const anchorX = Math.min(col, COLS - size.w)
    const anchorY = Math.min(row, ROWS - size.h)
    return { col, row, anchorX, anchorY }
  }

  function handleMouseMove(e) {
    setHover(cellFromEvent(e))
  }

  function handleClick(e) {
    const cell = cellFromEvent(e)
    if (!cell) return
    const existing = brickAt(cell.col, cell.row, bricks)
    if (existing) {
      setBricks((bs) => bs.filter((b) => b.id !== existing.id))
      return
    }
    const collision = bricks.some((b) => overlaps(cell.anchorX, cell.anchorY, size.w, size.h, b))
    if (collision) return
    setBricks((bs) => [
      ...bs,
      { id: nextId.current++, x: cell.anchorX, y: cell.anchorY, w: size.w, h: size.h, color },
    ])
  }

  function handleUndo() {
    setBricks((bs) => bs.slice(0, -1))
  }

  function handleClear() {
    setBricks([])
  }

  const hoverBrick = hover ? brickAt(hover.col, hover.row, bricks) : null
  const showGhost = hover && !hoverBrick
  const ghostInvalid =
    showGhost && bricks.some((b) => overlaps(hover.anchorX, hover.anchorY, size.w, size.h, b))

  return (
    <div className="app">
      <h1>🧱 Brick Builder</h1>
      <p className="subtitle">Pick a color and shape, then click the baseplate to build. Click a brick to remove it.</p>

      <div className="layout">
        <aside className="palette">
          <div className="palette-section">
            <h2>Color</h2>
            <div className="swatches">
              {COLORS.map((c) => (
                <button
                  key={c.hex}
                  className={`swatch${color === c.hex ? ' swatch--active' : ''}`}
                  style={{ background: c.hex }}
                  title={c.name}
                  onClick={() => setColor(c.hex)}
                />
              ))}
            </div>
          </div>

          <div className="palette-section">
            <h2>Shape</h2>
            <div className="shapes">
              {SIZES.map((s) => (
                <button
                  key={`${s.w}x${s.h}`}
                  className={`shape-btn${size.w === s.w && size.h === s.h ? ' shape-btn--active' : ''}`}
                  onClick={() => setSize(s)}
                  title={`${s.w}x${s.h}`}
                  style={{ width: s.w * 14 + 12, height: s.h * 14 + 12 }}
                >
                  <span className="shape-preview" style={{ background: color }} />
                </button>
              ))}
            </div>
          </div>

          <div className="palette-section actions">
            <button className="action-btn" onClick={handleUndo} disabled={bricks.length === 0}>
              Undo
            </button>
            <button className="action-btn action-btn--danger" onClick={handleClear} disabled={bricks.length === 0}>
              Clear board
            </button>
          </div>

          <p className="count">{bricks.length} brick{bricks.length === 1 ? '' : 's'} placed</p>
        </aside>

        <div
          className="baseplate"
          style={{ width: COLS * STUD, height: ROWS * STUD }}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHover(null)}
          onClick={handleClick}
        >
          {bricks.map((b) => (
            <Brick key={b.id} {...b} />
          ))}
          {showGhost && (
            <Brick
              x={hover.anchorX}
              y={hover.anchorY}
              w={size.w}
              h={size.h}
              color={color}
              ghost
              invalid={ghostInvalid}
            />
          )}
        </div>
      </div>
    </div>
  )
}
