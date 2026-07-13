import { useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import Scene from './Scene.jsx'
import { placementLevel, clampAnchor, worldToGrid, isTopmost } from './grid.js'
import './App.css'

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

export default function App() {
  const [bricks, setBricks] = useState([])
  const [color, setColor] = useState(COLORS[0].hex)
  const [size, setSize] = useState(SIZES[4])
  const [mode, setMode] = useState('build')
  const nextId = useRef(1)

  function handlePlace(px, pz) {
    const { x, y } = worldToGrid(px, pz)
    const anchor = clampAnchor(x, y, size.w, size.h)
    const level = placementLevel(bricks, anchor.x, anchor.y, size.w, size.h)
    if (level === null) return
    setBricks((bs) => [
      ...bs,
      { id: nextId.current++, x: anchor.x, y: anchor.y, w: size.w, h: size.h, level, color },
    ])
  }

  function handleErase(brick) {
    if (!isTopmost(bricks, brick)) return
    setBricks((bs) => bs.filter((b) => b.id !== brick.id))
  }

  function handleUndo() {
    setBricks((bs) => bs.slice(0, -1))
  }

  function handleClear() {
    setBricks([])
  }

  return (
    <div className="app">
      <h1>🧱 Brick Builder</h1>
      <p className="subtitle">
        Drag to rotate, scroll to zoom. Pick a color and shape, then click to build — even on top of
        other bricks. Switch to Erase to remove the topmost bricks.
      </p>

      <div className="layout">
        <aside className="palette">
          <div className="palette-section">
            <h2>Mode</h2>
            <div className="mode-toggle">
              <button
                className={`mode-btn${mode === 'build' ? ' mode-btn--active' : ''}`}
                onClick={() => setMode('build')}
              >
                Build
              </button>
              <button
                className={`mode-btn mode-btn--erase${mode === 'erase' ? ' mode-btn--active' : ''}`}
                onClick={() => setMode('erase')}
              >
                Erase
              </button>
            </div>
          </div>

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

        <div className="scene-wrap">
          <Canvas shadows camera={{ position: [16, 14, 20], fov: 42 }}>
            <Scene
              bricks={bricks}
              color={color}
              size={size}
              mode={mode}
              onPlace={handlePlace}
              onErase={handleErase}
              isErasable={(brick) => isTopmost(bricks, brick)}
            />
          </Canvas>
        </div>
      </div>
    </div>
  )
}
