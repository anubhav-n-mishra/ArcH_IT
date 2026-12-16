// Orthographic architecture scene. Each path carries a travelling packet.
const times = (n: number) => Array.from({ length: n }, (_, i) => i)
const lanes = [
  'M-35 232l153-76h80l118-59',
  'M-30 271l156-78h52l80 40 90-45',
  'M-25 323l167-83h90l85-43',
  'M64 365l222-111h46l76-38',
  'M186 354l99-49h92l110-55h100l220-110',
  'M235 377l126-63h48l86-43h86l190-95',
  'M380 362l137-69h87l120-60h90',
  'M429 191l151 76h58l86 43h92',
  'M515 179l83-41h64l140-70',
  'M448 120l137-68h59l134-67',
  'M438 86l128-64h52l84-42',
  'M174 156l-73-36H69L-28 72',
  'M216 192l-65-32v-30l-78-39H15l-67-34',
  'M387 178l-160-80h-61L52 41h-75',
  'M491 146l96-48h93l120-60',
  'M331 173l-107-53h-38L-30 12',
  'M595 180l80 40h47l90 45',
  'M462 195l45 23h84l90-45h67l50-25',
  'M278 206l-55 28h-51L-55 348',
  'M655 300l107 53',
  'M185 187l121 60 110-55',
  'M360 190l119 60 111-55',
]
const ink = (s: string) => 'url(#' + s + ')'
function Slab({
  y = 0,
  wide = false,
  active = false,
}: {
  y?: number
  wide?: boolean
  active?: boolean
}) {
  return (
    <g transform={'translate(0 ' + y + ') scale(' + (wide ? 1.17 : 1) + ')'}>
      <path
        d="M-91 0v24q0 4 6 7l76 38q9 5 18 0l76-38q6-3 6-7V0Z"
        fill={ink('side')}
        stroke="#8e6ff8"
        strokeWidth=".8"
      />
      <path
        d="M-91 18q0 4 6 7l76 38q9 4 18 0l76-38q6-3 6-7"
        stroke="#7854fc"
        fill="none"
        opacity=".64"
      />
      <path
        d="M-91 24q0 4 6 7l76 38q9 5 18 0l76-38q6-3 6-7"
        stroke="#ad81ff"
        fill="none"
        opacity=".65"
      />
      <path
        d="M-86 -5l77-38q9-5 18 0L86-5q10 5 0 10L9 44q-9 4-18 0L-86 5q-10-5 0-10"
        fill={ink(active ? 'lid' : 'slate')}
        stroke={active ? '#ede4ff' : '#9776ff'}
        strokeWidth="1.35"
      />
      <path
        d="M-90 2l81 42q9 4 18 0L90 2"
        fill="none"
        stroke="#d8baff"
        strokeWidth="2"
        opacity=".9"
        filter={ink('blur')}
      />
      {active && (
        <>
          <path
            d="M-76 0L0-38 76 0 0 38Z"
            fill="none"
            stroke="#eee3ff"
            opacity=".55"
          />
          <g fill="#fff" filter={ink('light')}>
            <path d="M-37 -6L0-24 37-6 0 12z" />
            <path d="M-37 2L0 20 37 2V8L0 27 -37 8Z" />
          </g>
        </>
      )}
      {times(13).map((i) => (
        <path
          key={i}
          d={'M' + (23 + i * 4) + ' ' + (43 - i * 2) + 'v10'}
          stroke="#100e2a"
          strokeWidth="2"
        />
      ))}
      <g transform="matrix(1 .5 0 1 -79 16)">
        <rect x="-2" y="-3" width="62" height="10" rx="2" fill="#0b0923" />
        {times(3).map((i) => (
          <circle
            key={i}
            cx={5 + i * 8}
            cy="2"
            r="2"
            fill={i === 1 ? '#7b85ff' : '#69fff3'}
            className="blink"
            style={{ animationDelay: (-y * i) / 30 + 's' }}
          />
        ))}
        <path
          d="M33 2h20"
          stroke="#ad97ff"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </g>
  )
}
function Disk({ y }: { y: number }) {
  return (
    <g transform={'translate(0 ' + y + ')'}>
      <path
        d="M-54 0v24a54 23 0 0 0 108 0V0"
        stroke="#a395ff"
        fill={ink('cylinder')}
      />
      <path
        d="M-54 20a54 23 0 0 0 108 0"
        stroke="#cda1ff"
        fill="none"
        opacity=".7"
      />
      <ellipse
        rx="54"
        ry="23"
        fill={ink('disc')}
        stroke="#e2dbff"
        strokeWidth="1.3"
      />
      <ellipse rx="45" ry="18" fill="none" stroke="#f3ebff" opacity=".45" />
      {times(3).map((i) => (
        <circle
          key={i}
          cx={23 + i * 6}
          cy={29 - i * 1.5}
          r="1.8"
          fill="#bafaff"
        />
      ))}
    </g>
  )
}
function Cube({
  x,
  y,
  s = 1,
  blue = false,
}: {
  x: number
  y: number
  s?: number
  blue?: boolean
}) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}
      stroke={blue ? '#bbfeff' : '#d4c3ff'}
      strokeWidth={s < 0.6 ? 2 : 1.5}
      strokeLinejoin="round"
    >
      <path d="M0-52 50-27 0-2 -50-27Z" fill={ink(blue ? 'ice' : 'lid')} />
      <path d="M-50-27 0-2V53L-50 27Z" fill={ink(blue ? 'ocean' : 'lid')} />
      <path d="M0-2 50-27V27L0 53Z" fill={ink(blue ? 'sea' : 'slate')} />
      <path d="M0-52V2L50 27M0 2L-50 27" opacity=".35" fill="none" />
      {blue && (
        <g>
          <path
            d="M0-23l21 11v23L0 22l-21-11v-23z"
            fill="#47e3ff"
            opacity=".65"
            filter={ink('haze')}
          />
          <path
            d="M0-18 18-9V10L0 19 -18 10V-9Z"
            fill="#83fcff"
            opacity=".85"
          />
          <path d="M-18-9 0 0 18-9M0 0V19" fill="none" />
        </g>
      )}
    </g>
  )
}
export function Scene() {
  return (
    <svg
      className="scene"
      viewBox="0 0 760 342"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {Object.entries({
          side: [
            '#312064',
            '#18103b',
            '#20184e',
            '#4c3996',
            '#181133',
            '#302064',
            '#5c49a3',
          ],
          slate: ['#51368c', '#281656', '#483085'],
          lid: ['#6b3ced', '#a478ff', '#c2adff'],
          disc: ['#4d39c3', '#a58cfe', '#6855dd'],
          cylinder: [
            '#1b1451',
            '#704ace',
            '#bba2ff',
            '#6142ce',
            '#3d2894',
            '#241766',
            '#4839ad',
            '#b99bff',
          ],
          ice: ['#59caff', '#85f8ff', '#5a97ff'],
          ocean: ['#2566c3', '#4fbaff', '#624af2'],
          sea: ['#5842c1', '#168dec', '#3afaff'],
        }).map(([id, c]) => (
          <linearGradient
            key={id}
            id={id}
            x2="100%"
            y2={['side', 'cylinder'].includes(id) ? '0%' : '60%'}
          >
            {c.map((stopColor, i) => (
              <stop key={i} stopColor={stopColor} offset={i / (c.length - 1)} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id="aura">
          <stop stopColor="#8950ff" stopOpacity=".72" />
          <stop offset="1" stopColor="#5924f5" stopOpacity="0" />
        </radialGradient>
        <pattern id="grid" width="94" height="47" patternUnits="userSpaceOnUse">
          <path
            d="M0 0L94 47M94 0L0 47"
            stroke="#aa94ff"
            strokeWidth=".65"
            opacity=".18"
          />
        </pattern>
        <filter id="blur" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <filter id="haze" x="-150%" y="-150%" width="400%" height="400%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id="light" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="a" />
          <feMerge>
            <feMergeNode in="a" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <ellipse
        cx="380"
        cy="178"
        rx="380"
        ry="231"
        fill={ink('aura')}
        opacity=".58"
      />
      <rect width="810" height="360" fill={ink('grid')} />
      {times(98).map((i) => (
        <circle
          key={i}
          cx={(i * 557) % 760}
          cy={(i * 103 + i * i * 43) % 342}
          r={i % 6 === 0 ? 1.6 : 0.85}
          fill={i % 3 ? '#bc9aff' : '#9dcfff'}
          opacity={0.25 + (i % 7) * 0.11}
        />
      ))}
      {lanes.map((d, i) => (
        <g key={i} fill="none" stroke={i % 4 === 2 ? '#4bcbff' : '#9763ff'}>
          <path
            d={d}
            opacity={i < 9 || i >= 20 ? 0.78 : 0.38}
            strokeWidth={i < 9 ? 1.4 : 0.9}
          />
          <path
            className="signal"
            d={d}
            strokeWidth="2.2"
            strokeLinecap="round"
            style={{
              animationDuration: 4 + (i % 4) + 's',
              animationDelay: -i * 0.74 + 's',
            }}
          />
        </g>
      ))}
      {[
        [127, 193],
        [258, 233],
        [285, 305],
        [377, 305],
        [587, 98],
        [680, 98],
        [587, 250],
        [638, 267],
        [166, 98],
        [585, 52],
        [224, 120],
        [604, 293],
        [99, 120],
        [486, 250],
        [332, 254],
        [118, 156],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <ellipse
            cx={cx}
            cy={cy}
            rx="8"
            ry="5"
            fill="#8d62ff"
            filter={ink('blur')}
          />
          <ellipse cx={cx} cy={cy} rx="4" ry="2.5" fill="#eee7ff" />
        </g>
      ))}
      <g transform="translate(386 204)">
        <ellipse rx="175" ry="95" cy="21" fill={ink('aura')} />
        <path
          d="M-135 20 0 -48 135 20 0 88Z"
          fill="none"
          stroke="#ba8bff"
          strokeWidth="2"
          filter={ink('light')}
        />
        <Slab wide y={-3} />
        <g className="hovercraft">
          {[0, 1, 2, 3].map((i) => (
            <Slab key={i} active={i === 3} y={-28 - 34 * i} />
          ))}
        </g>
      </g>
      <g transform="translate(589 171) scale(.77)">
        <Slab />
        <g className="drift">
          {[-26, -57, -88].map((y) => (
            <Disk key={y} y={y} />
          ))}
        </g>
      </g>
      <g transform="translate(179 180) scale(.72)">
        <Slab />
        <g className="drift">
          <Cube x={0} y={-59} s={1.06} blue />
        </g>
      </g>
      <g className="hovercraft">
        <Cube x={265} y={55} s={0.25} />
        <Cube x={497} y={269} s={0.28} />
        <Cube x={712} y={107} s={0.19} />
      </g>
      <g className="drift">
        <Cube x={103} y={240} s={0.19} />
        <Cube x={514} y={60} s={0.15} blue />
        <Cube x={679} y={268} s={0.17} blue />
      </g>
    </svg>
  )
}
export function Gem({ index = 0 }: { index?: number }) {
  return (
    <svg
      viewBox="0 0 56 56"
      width="50"
      height="50"
      aria-hidden
      style={{
        filter: 'hue-rotate(' + [0, 302, 255, 135, 95, 45][index % 6] + 'deg)',
      }}
    >
      <defs>
        <linearGradient id={'gem' + index} x2="1" y2="1">
          <stop stopColor="#e2d6ff" />
          <stop offset="1" stopColor="#9965ff" />
        </linearGradient>
      </defs>
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          transform={'translate(28 ' + (32 - i * 9) + ')'}
          strokeLinejoin="round"
          stroke="#c3a0ff"
          strokeWidth=".6"
        >
          <path d="M-21 0v5L0 16V11Z" fill="#9062ff" />
          <path d="M21 0v5L0 16V11Z" fill="#5d37ce" />
          <path
            d="M-21 0L0-11 21 0 0 11Z"
            fill={i === 2 ? ink('gem' + index) : '#5226b4'}
          />
        </g>
      ))}
    </svg>
  )
}
