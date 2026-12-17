import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import type { Drawing, Block } from './simulator'
import {
  bound,
  boxString,
  extent,
  fit,
  transform,
  visible,
  type Point,
  type Camera,
} from './viewport'

const center = { x: 0, y: 0 }
function gesture(points: Map<number, Point>) {
  const [a, b] = points.values()
  if (!b) return { at: a, span: 0 }
  return {
    at: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    span: Math.hypot(a.x - b.x, a.y - b.y),
  }
}
function offset(svg: SVGSVGElement, e: { clientX: number; clientY: number }) {
  const r = svg.getBoundingClientRect()
  return {
    x: e.clientX - r.left - r.width / 2,
    y: e.clientY - r.top - r.height / 2,
  }
}
type Drag = {
  start: Point
  block: Block
  base: Drawing
  next?: Drawing
  ids: number[]
}
export function useCanvas(
  d: Drawing,
  snap: boolean,
  selection: number[],
  set: (d: Drawing) => void,
  save: (d: Drawing, old: Drawing) => void,
  select: (id: number, extend: boolean, tap: boolean) => void,
) {
  const svg = useRef<SVGSVGElement>(null)
  const [size, resize] = useState({ width: 850, height: 540 })
  const [camera, move] = useState<Camera | null>(null)
  const current = camera ?? fit(d.blocks, size)
  const view = visible(current, size)
  const points = useRef(new Map<number, Point>()).current
  const drag = useRef<Drag | null>(null)
  const base = useRef(current)
  useLayoutEffect(() => {
    base.current = current
  })
  useLayoutEffect(() => {
    const node = svg.current!
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width && height) resize({ width, height })
    })
    observer.observe(node)
    function wheel(e: WheelEvent) {
      e.preventDefault()
      const at = offset(node, e)
      const delta =
        e.deltaY *
        (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? node.clientHeight : 1)
      move((c) =>
        transform(
          c ?? base.current,
          at,
          at,
          Math.exp(-delta * (e.ctrlKey ? 0.009 : 0.002)),
        ),
      )
    }
    // Suppress the compatibility click on the inspector that a tap just opened.
    const preventClick = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault()
    }
    node.addEventListener('touchend', preventClick, { passive: false })
    node.addEventListener('wheel', wheel, { passive: false })
    return () => {
      node.removeEventListener('wheel', wheel)
      node.removeEventListener('touchend', preventClick)
      observer.disconnect()
    }
  }, [])
  function zoom(ratio: number) {
    move((c) => transform(c ?? base.current, center, center, ratio))
  }
  function down(e: PointerEvent<SVGSVGElement>) {
    if (e.button !== 0 && e.button !== 1) return
    const node = e.currentTarget
    node.focus({ preventScroll: true })
    node.setPointerCapture(e.pointerId)
    const at = offset(node, e)
    points.set(e.pointerId, at)
    if (points.size > 1) {
      // A second finger converts the gesture to a pinch without editing the block.
      if (drag.current?.next) set(drag.current.base)
      drag.current = null
      return
    }
    const id = (e.target as Element)
      .closest('[data-block]')
      ?.getAttribute('data-block')
    const block =
      id != null ? d.blocks.find((b) => b.id === Number(id)) : undefined
    if (block && e.button === 0) {
      if (e.shiftKey) {
        select(block.id, true, false)
        return
      }
      drag.current = {
        start: at,
        block,
        base: d,
        ids: selection.includes(block.id) ? selection : [block.id],
      }
    }
  }
  function pointerMove(e: PointerEvent<SVGSVGElement>) {
    if (!points.has(e.pointerId)) return
    const from = gesture(points)
    const at = offset(e.currentTarget, e)
    points.set(e.pointerId, at)
    const action = drag.current
    if (!action) {
      const to = gesture(points)
      move((c) =>
        transform(
          c ?? base.current,
          from.at,
          to.at,
          from.span && to.span ? to.span / from.span : 1,
        ),
      )
      return
    }
    const dx = at.x - action.start.x,
      dy = at.y - action.start.y
    if (!action.next) {
      if (Math.hypot(dx, dy) < 4) return
      move(current)
      select(action.block.id, false, false)
    }
    const round = (x: number) =>
      snap ? Math.round(x / 10) * 10 : Math.round(x)
    const tx = round(action.block.x + dx / current.zoom) - action.block.x
    const ty = round(action.block.y + dy / current.zoom) - action.block.y
    action.next = {
      ...action.base,
      blocks: action.base.blocks.map((b) =>
        action.ids.includes(b.id)
          ? { ...b, x: bound(b.x + tx), y: bound(b.y + ty) }
          : b,
      ),
    }
    set(action.next)
  }
  function end(e: PointerEvent<SVGSVGElement>) {
    if (!points.delete(e.pointerId)) return
    const action = drag.current
    drag.current = null
    if (!action) return
    if (e.type !== 'pointerup') {
      if (action.next) set(action.base)
    } else if (action.next) save(action.next, action.base)
    else select(action.block.id, false, true)
  }
  const handlers = {
    onPointerDown: down,
    onPointerMove: pointerMove,
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
  }
  function exportSvg() {
    const copy = svg.current!.cloneNode(true) as SVGSVGElement
    copy.removeAttribute('class')
    const box = extent(d.blocks)
    copy.setAttribute('viewBox', boxString(box))
    copy.setAttribute('width', String(box.width))
    copy.setAttribute('height', String(box.height))
    copy.removeAttribute('tabindex')
    return copy
  }
  return {
    svg,
    handlers,
    view,
    current,
    move,
    zoom,
    exportSvg,
    fit: () => move(null),
  }
}
