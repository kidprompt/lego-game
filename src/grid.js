export const STUD = 1
export const COLS = 20
export const ROWS = 14
export const LEVEL_HEIGHT = 1.15
export const STUD_HEIGHT = 0.3
export const STUD_RADIUS = STUD * 0.28
export const BRICK_GAP = 0.06

function footprintCells(x, y, w, h) {
  const out = []
  for (let dx = 0; dx < w; dx++) {
    for (let dy = 0; dy < h; dy++) out.push([x + dx, y + dy])
  }
  return out
}

export function heightAt(bricks, cx, cy) {
  let top = 0
  for (const b of bricks) {
    if (cx >= b.x && cx < b.x + b.w && cy >= b.y && cy < b.y + b.h) {
      top = Math.max(top, b.level + 1)
    }
  }
  return top
}

// The level a w x h footprint would rest at if placed at (x, y), or null if
// out of bounds or the footprint spans cells of uneven height (nothing to
// rest flat on).
export function placementLevel(bricks, x, y, w, h) {
  if (x < 0 || y < 0 || x + w > COLS || y + h > ROWS) return null
  const heights = footprintCells(x, y, w, h).map(([cx, cy]) => heightAt(bricks, cx, cy))
  const base = heights[0]
  return heights.every((hgt) => hgt === base) ? base : null
}

export function topBrickAt(bricks, cx, cy) {
  let top = null
  for (const b of bricks) {
    if (cx >= b.x && cx < b.x + b.w && cy >= b.y && cy < b.y + b.h) {
      if (!top || b.level > top.level) top = b
    }
  }
  return top
}

// A brick can only be removed if nothing rests on top of it anywhere in its footprint.
export function isTopmost(bricks, brick) {
  return footprintCells(brick.x, brick.y, brick.w, brick.h).every(
    ([cx, cy]) => topBrickAt(bricks, cx, cy)?.id === brick.id,
  )
}

export function brickCenter(x, y, w, h) {
  return {
    px: (x - COLS / 2 + w / 2) * STUD,
    pz: (y - ROWS / 2 + h / 2) * STUD,
  }
}

export function worldToGrid(px, pz) {
  return {
    x: Math.floor(px / STUD + COLS / 2),
    y: Math.floor(pz / STUD + ROWS / 2),
  }
}

export function clampAnchor(x, y, w, h) {
  return {
    x: Math.min(Math.max(x, 0), COLS - w),
    y: Math.min(Math.max(y, 0), ROWS - h),
  }
}
