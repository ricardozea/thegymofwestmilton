/**
 * Intro loader: six plates slide inward onto the bar, the bar flexes and
 * springs as they lock, and the green glow pulses before the iris reveal.
 * Animation lives in styles/tgwmv2.css (.tgwm-barbell*).
 */
const LEFT = [18, 35.57, 53.14]
const RIGHT = [329.29, 346.86, 364.43]

function Plate({ x, side, i }: { x: number; side: 'l' | 'r'; i: number }) {
  return (
    <rect
      className={`tgwm-barbell__plate tgwm-barbell__plate--${side}`}
      style={{ animationDelay: `${i * 90}ms` }}
      x={x}
      y="2"
      width="17.57"
      height="81"
      rx="8.785"
      fill="#6BB322"
      stroke="#fff"
      strokeWidth="4"
    />
  )
}

export default function LoaderBarbell() {
  return (
    <svg
      className="tgwm-barbell"
      viewBox="0 0 400 85"
      width="400"
      height="85"
      role="img"
      aria-label="Loading"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g className="tgwm-barbell__rig">
        <rect
          className="tgwm-barbell__bar"
          x="2"
          y="37.73"
          width="396"
          height="9.54"
          fill="#6BB322"
          stroke="#fff"
          strokeWidth="4"
        />
        {LEFT.map((x, i) => (
          <Plate key={x} x={x} side="l" i={LEFT.length - 1 - i} />
        ))}
        {RIGHT.map((x, i) => (
          <Plate key={x} x={x} side="r" i={i} />
        ))}
      </g>
    </svg>
  )
}
