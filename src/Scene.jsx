import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from '@react-three/drei'
import {
  STUD,
  COLS,
  ROWS,
  LEVEL_HEIGHT,
  STUD_HEIGHT,
  STUD_RADIUS,
  BRICK_GAP,
  brickCenter,
  worldToGrid,
  clampAnchor,
  placementLevel,
} from './grid.js'

function useBaseplateTexture() {
  return useMemo(() => {
    const cell = 32
    const canvas = document.createElement('canvas')
    canvas.width = COLS * cell
    canvas.height = ROWS * cell
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#2e8b3d'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'
    for (let x = 0; x < COLS; x++) {
      for (let y = 0; y < ROWS; y++) {
        ctx.beginPath()
        ctx.arc(x * cell + cell / 2, y * cell + cell / 2, cell * 0.32, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.anisotropy = 4
    return texture
  }, [])
}

function studPositions(w, h) {
  const positions = []
  for (let dx = 0; dx < w; dx++) {
    for (let dy = 0; dy < h; dy++) {
      positions.push([(dx - w / 2 + 0.5) * STUD, (dy - h / 2 + 0.5) * STUD])
    }
  }
  return positions
}

function BrickMesh({ x, y, w, h, level, color, opacity = 1 }) {
  const { px, pz } = brickCenter(x, y, w, h)
  const py = level * LEVEL_HEIGHT
  const studs = useMemo(() => studPositions(w, h), [w, h])
  const transparent = opacity < 1

  return (
    <group position={[px, py, pz]}>
      <mesh castShadow={!transparent} receiveShadow={!transparent} position={[0, LEVEL_HEIGHT / 2, 0]}>
        <boxGeometry args={[w * STUD - BRICK_GAP, LEVEL_HEIGHT, h * STUD - BRICK_GAP]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.05} transparent={transparent} opacity={opacity} />
      </mesh>
      {studs.map(([sx, sz], i) => (
        <mesh key={i} castShadow={!transparent} position={[sx, LEVEL_HEIGHT + STUD_HEIGHT / 2, sz]}>
          <cylinderGeometry args={[STUD_RADIUS, STUD_RADIUS, STUD_HEIGHT, 20]} />
          <meshStandardMaterial color={color} roughness={0.3} metalness={0.05} transparent={transparent} opacity={opacity} />
        </mesh>
      ))}
    </group>
  )
}

function Brick({ brick, mode, highlighted, erasable, onPlace, onErase, onHover }) {
  const { color } = brick

  function handleClick(e) {
    e.stopPropagation()
    if (mode === 'erase') {
      onErase(brick)
    } else {
      onPlace(e.point.x, e.point.z)
    }
  }

  function handlePointerMove(e) {
    e.stopPropagation()
    onHover(mode === 'erase' ? { brickId: brick.id } : { point: e.point })
  }

  const displayColor = highlighted ? (erasable ? '#ff6b6b' : '#555555') : color

  return (
    <group onClick={handleClick} onPointerMove={handlePointerMove} onPointerLeave={() => onHover(null)}>
      <BrickMesh {...brick} color={displayColor} />
    </group>
  )
}

function Baseplate({ onPlace, onHover }) {
  const texture = useBaseplateTexture()

  return (
    <mesh
      receiveShadow
      rotation={[-Math.PI / 2, 0, 0]}
      onClick={(e) => {
        e.stopPropagation()
        onPlace(e.point.x, e.point.z)
      }}
      onPointerMove={(e) => {
        e.stopPropagation()
        onHover({ point: e.point })
      }}
      onPointerLeave={() => onHover(null)}
    >
      <planeGeometry args={[COLS * STUD, ROWS * STUD]} />
      <meshStandardMaterial map={texture} roughness={0.9} />
    </mesh>
  )
}

export default function Scene({ bricks, color, size, mode, onPlace, onErase, isErasable }) {
  const [hover, setHover] = useState(null)

  const ghost = useMemo(() => {
    if (mode !== 'build' || !hover?.point) return null
    const { x, y } = worldToGrid(hover.point.x, hover.point.z)
    const anchor = clampAnchor(x, y, size.w, size.h)
    const level = placementLevel(bricks, anchor.x, anchor.y, size.w, size.h)
    return { anchor, level, valid: level !== null }
  }, [hover, mode, size, bricks])

  const hoveredBrickId = mode === 'erase' ? hover?.brickId : null

  return (
    <>
      <color attach="background" args={['#1c1f26']} />
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[12, 22, 10]}
        intensity={1.15}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={1}
        shadow-camera-far={60}
      />
      <directionalLight position={[-10, 8, -14]} intensity={0.3} />

      <Baseplate onPlace={onPlace} onHover={setHover} />

      {bricks.map((b) => (
        <Brick
          key={b.id}
          brick={b}
          mode={mode}
          highlighted={hoveredBrickId === b.id}
          erasable={isErasable(b)}
          onPlace={onPlace}
          onErase={onErase}
          onHover={setHover}
        />
      ))}

      {ghost && (
        <BrickMesh
          x={ghost.anchor.x}
          y={ghost.anchor.y}
          w={size.w}
          h={size.h}
          level={ghost.level ?? 0}
          color={ghost.valid ? color : '#555555'}
          opacity={0.5}
        />
      )}

      <OrbitControls
        makeDefault
        target={[0, 1.5, 0]}
        enableDamping
        dampingFactor={0.08}
        minDistance={6}
        maxDistance={42}
        minPolarAngle={0.15}
        maxPolarAngle={1.45}
      />
    </>
  )
}
