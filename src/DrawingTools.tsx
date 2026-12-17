import { useState } from 'react'
import { profiles, kinds, type Kind } from './profiles'
import { type Drawing, type Block } from './simulator'
import { downloadFile } from './Experiment'
export const categories = [...new Set(kinds.map((k) => profiles[k][0]))]
export function Roles() {
  return categories.map((c) => (
    <optgroup key={c} label={c}>
      {kinds
        .filter((k) => profiles[k][0] === c)
        .map((k) => (
          <option key={k}>{k}</option>
        ))}
    </optgroup>
  ))
}
export function Library({ add }: { add: (k: Kind) => void }) {
  const [query, search] = useState('')
  return (
    <details className="componentShelf">
      <summary>Component library · {kinds.length}</summary>
      <input
        className="field"
        type="search"
        placeholder="Find a component"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      {categories.map((c) => {
        const items = kinds.filter(
          (k) =>
            profiles[k][0] === c &&
            (k + ' ' + c).toLowerCase().includes(query.toLowerCase()),
        )
        return items.length ? (
          <div key={c}>
            <strong>{c}</strong>
            {items.map((k) => (
              <button
                key={k}
                draggable
                onDragStart={(e) =>
                  e.dataTransfer.setData('application/arch', k)
                }
                onClick={() => add(k)}
              >
                {k}
              </button>
            ))}
          </div>
        ) : null
      })}
    </details>
  )
}
export function layout(d: Drawing) {
  const count = d.blocks.length,
    cols = Math.min(5, Math.max(1, Math.ceil(Math.sqrt(count * 1.5)))),
    rows = Math.ceil(count / cols)
  return {
    ...d,
    blocks: d.blocks.map((b, i) => {
      const row = Math.floor(i / cols),
        col = i % cols
      return {
        ...b,
        x: Math.round(
          8 + ((row % 2 ? cols - 1 - col : col) * 670) / Math.max(1, cols - 1),
        ),
        y: Math.round(
          8 + (row * Math.max(416, (rows - 1) * 132)) / Math.max(1, rows - 1),
        ),
      }
    }),
  }
}
export function zones(blocks: Block[]) {
  const paths = new Set<string>()
  for (const b of blocks) {
    const parts = b.group?.split('/') ?? []
    for (let i = 1; i <= parts.length; i++)
      paths.add(parts.slice(0, i).join('/'))
  }
  return [...paths]
    .filter(Boolean)
    .sort()
    .map((path) => {
      const members = blocks.filter(
        (b) => b.group === path || b.group?.startsWith(path + '/'),
      )
      const xs = members.map((b) => b.x),
        ys = members.map((b) => b.y)
      const x = Math.min(...xs),
        y = Math.min(...ys)
      return {
        path,
        members,
        x,
        y,
        width: Math.max(...xs) - x + 160,
        height: Math.max(...ys) - y + 100,
      }
    })
}
export async function png(svg: SVGSVGElement) {
  const img = new Image()
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(svg)], {
      type: 'image/svg+xml',
    }),
  )
  try {
    img.src = url
    await img.decode()
    const c = document.createElement('canvas')
    c.width = 1700
    c.height = svg.viewBox.baseVal.height * 2
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    c.toBlob((blob) => {
      if (blob) downloadFile(blob, 'design.png')
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}
