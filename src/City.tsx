// Each footprint is projected onto two 2:1 drafting axes.
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const schemes = {
  paper: ['#fffefa', '#f2efe7', '#a9b2b4'],
  ink: ['#63737b', '#33434b', '#152630'],
  red: ['#ff9060', '#ff6331', '#ce4018'],
}
type Tone = keyof typeof schemes
function Slab({
  x,
  y,
  r,
  h,
  tone = 'paper',
  vents = 0,
  windows = 0,
}: {
  x: number
  y: number
  r: number
  h: number
  tone?: Tone
  vents?: number
  windows?: number
}) {
  const [top, left, right] = schemes[tone]
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <path d={`M${-r} 0L0 ${r / 2}v${h}l${-r} ${-r / 2}z`} fill={left} />
      <path d={`M${r} 0L0 ${r / 2}v${h}l${r} ${-r / 2}z`} fill={right} />
      <path d={`M${-r} 0L0 ${-r / 2}L${r} 0L0 ${r / 2}Z`} fill={top} />
      {vents > 0 && (
        <g strokeWidth=".8" transform={`translate(0 ${r / 2}) skewY(-26.565)`}>
          {range(vents).map((i) => (
            <path
              d={`M${((i + 1) * r) / (vents + 1)} 3v${h - 6}`}
              key={i}
              stroke={tone === 'ink' ? '#84959c' : '#24313b'}
            />
          ))}
        </g>
      )}
      {windows > 0 && (
        <g transform={`translate(${-r} 0) skewY(26.565)`}>
          {range(windows).map((i) => (
            <rect
              key={i}
              x={7 + i * 6}
              y={h * 0.25}
              width={2.2}
              height={h * 0.5}
              fill="#23303a"
              stroke="none"
            />
          ))}
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={r - 9 - i * 6}
              cy={h / 2}
              r="1.9"
              fill={i === 0 ? '#ff5925' : '#fff'}
              className={i === 0 ? 'blink' : ''}
              strokeWidth=".6"
            />
          ))}
        </g>
      )}
    </g>
  )
}
function Disk({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {range(4).map((i) => (
        <g key={i} transform={`translate(0 ${-i * 17})`}>
          <path
            d="M-43 0v13a43 20 0 0 0 86 0V0"
            fill={i === 2 ? '#ff6939' : '#eeeae0'}
          />
          <path
            d="M0 20v13Q43 33 43 13V0"
            fill={i === 2 ? '#c93c16' : '#95a1a7'}
          />
          <ellipse rx="43" ry="20" fill={i === 3 ? '#fffefa' : '#2c3e47'} />
          <circle cx="-14" cy="25" r="1.8" fill="#152630" />
        </g>
      ))}
      <ellipse cy="-51" rx="25" ry="11" fill="none" />
      <ellipse cy="-51" rx="19" ry="8" fill="#ff6939" />
    </g>
  )
}
const routes = [
  'M-3 189l105 52 100-50 113 56',
  'M-10 320l180-90 128 64 95-48',
  'M222 400l83-42h58l212-106 150 75',
  'M700 64L497 166l-112-56-160 80',
  'M390 228l178 89 130-65',
  'M95 64l128 64 71-35',
  'M437 255l211-106h85',
  'M285 254l-74 37-50-25-120 60',
  'M385 402l139-69 85 42',
]
export function City() {
  return (
    <svg
      className="city"
      viewBox="0 0 690 380"
      fill="none"
      stroke="#24333b"
      strokeWidth="1.25"
      strokeLinejoin="round"
      aria-hidden
    >
      <defs>
        <pattern
          width="54"
          height="27"
          id="drafting"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0L54 27M0 27L54 0"
            stroke="#475961"
            opacity=".17"
            strokeWidth=".7"
          />
        </pattern>
        <pattern
          width="5"
          height="5"
          id="shading"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 5L5 0" stroke="#24333b" strokeWidth=".9" opacity=".75" />
        </pattern>
      </defs>
      <rect
        x="-140"
        y="-100"
        width="1000"
        height="600"
        fill="url(#drafting)"
        stroke="none"
      />
      <circle cx="492" cy="105" r="89" fill="#ff5827" stroke="none" />
      <path
        d="M56 102v207M130 50v300M263 22v351M377 -10v415M491 -5v358M595 10v343M242 43h277M235 307h310"
        strokeDasharray="5 5"
        strokeWidth=".7"
        opacity=".6"
      />
      {routes.map((d, i) => (
        <g key={i}>
          <path d={d} strokeWidth={i % 3 === 0 ? 1.7 : 0.9} />
          <path
            d={d}
            className="moving"
            style={{ animationDelay: -i * 0.76 + 's' }}
          />
        </g>
      ))}
      <g fill="url(#shading)" stroke="none">
        <path d="M258 251l120 60 240-120-120-60zM70 245l61 30 94-47-60-30zM490 302l72 36 120-60-72-36z" />
      </g>
      <Slab x={174} y={126} r={40} h={12} tone="ink" />
      <Slab x={174} y={104} r={30} h={21} tone="paper" vents={8} />
      <Slab x={174} y={84} r={21} h={18} tone="red" />
      <Slab x={377} y={233} r={113} h={16} tone="ink" vents={22} />
      {[189, 145, 101].map((y, i) => (
        <g key={i} className={'lift lift' + i}>
          <Slab x={377} y={y + 21} r={85} h={16} tone="ink" vents={14} />
          <Slab
            x={377}
            y={y}
            r={110}
            h={22}
            tone={i === 1 ? 'red' : 'paper'}
            vents={26}
            windows={9}
          />
        </g>
      ))}
      <g className="lift lift2">
        <path
          d="M298 101l79-39 79 39-79 39zM313 101l64-32 64 32-64 32z"
          strokeWidth="1"
        />
        {range(8).map((i) => (
          <path
            key={i}
            d={`M${332 + i * 9} ${96 - i * 4.5}l54 27m-9 -2l-9 5`}
            strokeWidth=".8"
          />
        ))}
        <Slab x={377} y={83} r={42} h={14} tone="ink" vents={7} />
        <Slab x={377} y={68} r={33} h={13} tone="red" />
        <path d="M355 68l22-11 22 11-22 11z" fill="#ff5b21" />
      </g>
      <Slab x={130} y={228} r={64} h={14} tone="ink" vents={13} />
      <Disk x={130} y={205} />
      <Slab x={562} y={284} r={72} h={14} tone="ink" vents={13} />
      {[0, 1, 2, 3].map((i) => (
        <Slab
          key={i}
          x={518 + i * 24}
          y={238 - i * 12}
          r={24}
          h={57}
          tone={i === 1 ? 'red' : 'paper'}
          vents={5}
        />
      ))}
      <Slab x={589} y={273} r={22} h={16} tone="red" />
      <Slab x={590} y={141} r={41} h={10} tone="ink" />
      <Slab x={590} y={112} r={29} h={28} tone="paper" vents={7} windows={1} />
      {[
        [79, 91],
        [210, 291],
        [306, 357],
        [620, 61],
        [558, 159],
        [461, 328],
        [201, 190],
        [115, 143],
      ].map(([x, y]) => (
        <path key={x} d={`M${x - 5} ${y}h10m-5 -5v10`} />
      ))}
      <g
        fontFamily="Mono,monospace"
        fontSize="9"
        letterSpacing="1"
        stroke="none"
        fill="#27373e"
      >
        <text x="102" y="305">
          STORAGE
        </text>
        <text x="320" y="335">
          COMPUTE
        </text>
        <text x="521" y="357">
          NETWORK
        </text>
      </g>
    </svg>
  )
}
