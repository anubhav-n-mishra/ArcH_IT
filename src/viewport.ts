import type { Block } from './simulator.ts'

export type Point = { x: number; y: number }
export type Size = { width: number; height: number }
export type Camera = Point & { zoom: number }
export const limit = 4096
export const bound = (v: number) => Math.min(limit, Math.max(-limit, v))
export const scale = (v: number) => Math.min(4, Math.max(0.02, v))

export function extent(blocks: Block[]) {
  if (!blocks.length) return { x: 0, y: 0, width: 850, height: 540 }
  const xs = blocks.map((b) => b.x),
    ys = blocks.map((b) => b.y)
  const x = Math.min(...xs) - 30,
    y = Math.min(...ys) - 40
  return {
    x,
    y,
    width: Math.max(...xs) + 190 - x,
    height: Math.max(...ys) + 140 - y,
  }
}
export function fit(blocks: Block[], size: Size): Camera {
  const box = extent(blocks)
  const inset = Math.min(66, size.height * 0.3)
  const zoom = scale(
    Math.min(1.5, size.width / box.width, (size.height - inset) / box.height),
  )
  return {
    x: box.x + box.width / 2,
    y: box.y + box.height / 2 + inset / (2 * zoom),
    zoom,
  }
}
export function visible(c: Camera, size: Size) {
  const width = size.width / c.zoom,
    height = size.height / c.zoom
  return { x: c.x - width / 2, y: c.y - height / 2, width, height }
}
// Screen offsets are relative to the center of the viewport. Keep the world
// point beneath the old pointer (or pinch midpoint) beneath the new one.
export function transform(
  c: Camera,
  from: Point,
  to: Point,
  ratio: number,
): Camera {
  const zoom = scale(c.zoom * ratio)
  return {
    x: c.x + from.x / c.zoom - to.x / zoom,
    y: c.y + from.y / c.zoom - to.y / zoom,
    zoom,
  }
}
export function boxString(b: Point & Size) {
  return [b.x, b.y, b.width, b.height].join(' ')
}
