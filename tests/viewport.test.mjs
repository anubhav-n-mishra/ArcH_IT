import test from 'node:test'
import assert from 'node:assert/strict'
import {
  fit,
  visible,
  transform,
  extent,
  limit,
  bound,
} from '../src/viewport.ts'
import { block, migrate, validDrawing } from '../src/simulator.ts'
import { empty, validate } from '../src/core.ts'

test('fit keeps all blocks inside a phone and above the floating zoom controls', () => {
  for (const size of [
    { width: 292, height: 345 },
    { width: 900, height: 560 },
    { width: 620, height: 260 },
  ]) {
    for (const blocks of [
      [block(0, 42, 200, 'Client'), block(1, 636, 200, 'Database')],
      [block(0, -limit, -limit, 'Class'), block(1, limit, limit, 'Interface')],
    ]) {
      const c = fit(blocks, size)
      const view = visible(c, size)
      for (const b of blocks) {
        assert.ok(b.x >= view.x && b.x + 160 <= view.x + view.width)
        assert.ok(
          b.y >= view.y && b.y + 100 <= view.y + view.height - 66 / c.zoom,
        )
      }
    }
  }
})
test('a wheel or moving pinch keeps the same point under the fingers, even at zoom limits', () => {
  const c = { x: 122, y: 334, zoom: 1.2 }
  const from = { x: 35, y: -60 },
    to = { x: 75, y: -95 }
  for (const ratio of [0.001, 0.5, 1, 2, 100]) {
    const next = transform(c, from, to, ratio)
    assert.ok(next.zoom >= 0.02 && next.zoom <= 4)
    for (const k of ['x', 'y'])
      assert.ok(
        Math.abs(next[k] + to[k] / next.zoom - c[k] - from[k] / c.zoom) < 1e-8,
      )
  }
})
test('expanded coordinates round-trip in project backups without changing legacy validation', () => {
  const legacy = { blocks: [block(1, 10, 20, 'Service')], wires: [] }
  const d = migrate(legacy)
  d.blocks = [block(1, -600, 1500, 'Service'), block(2, 2000, -350, 'Database')]
  assert.ok(validDrawing(d))
  assert.ok(!validDrawing({ ...d, version: 1 }))
  assert.deepEqual(
    validate(
      JSON.parse(JSON.stringify({ ...empty(), projects: { legacy, d } })),
    ).projects,
    { legacy, d },
  )
  const box = extent(d.blocks)
  assert.ok(box.x <= -600 && box.x + box.width >= 2160)
  assert.ok(box.y <= -350 && box.y + box.height >= 1600)
  d.blocks[1].x = limit + 1
  assert.equal(bound(d.blocks[1].x), limit)
  assert.ok(!validDrawing(d))
})
