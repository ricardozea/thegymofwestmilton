import { useId } from 'react'

/**
 * Weightlifter emblem: a figure pressing a loaded barbell overhead.
 * `animated` loops the lift (SMIL keeps the arms and barbell in sync) with a
 * subtle accent pulse on the plates. Static version shows the barbell locked out.
 */
export default function Lifter({
  animated = false,
  halo = false,
  size = 40,
}: {
  animated?: boolean
  halo?: boolean
  size?: number
}) {
  const uid = useId()
  const rest = 52
  const top = 14
  const dur = '1.1s'
  const times = '0;0.45;0.7;1'
  const splines = '0.45 0 0.2 1;0 0 1 1;0.45 0 0.2 1'
  const motion = {
    dur,
    repeatCount: 'indefinite',
    calcMode: 'spline',
    keyTimes: times,
    keySplines: splines,
  } as const

  return (
    <svg
      className={`tgwm-lifter${animated ? ' tgwm-lifter--animated' : ''}`}
      width={size}
      height={size}
      viewBox="0 -4 120 124"
      role="img"
      aria-labelledby={uid}
    >
      <title id={uid}>Weightlifter pressing a barbell overhead</title>
      {halo && <circle className="tgwm-lifter__halo" cx="60" cy="58" r="52" />}

      {/* legs, torso, head */}
      <g className="tgwm-lifter__body">
        <path d="M60 84 47 114M60 84 73 114" strokeWidth="8" />
        <path d="M60 56v30" strokeWidth="12" />
        <path d="M52 56h16" strokeWidth="9" />
      </g>
      <circle className="tgwm-lifter__head" cx="60" cy="38" r="8" />

      {/* arms follow the hands */}
      <g className="tgwm-lifter__body" strokeWidth="6">
        <line x1="53" y1="57" x2="38" y2={animated ? rest : top}>
          {animated && (
            <animate attributeName="y2" values={`${rest};${top};${top};${rest}`} {...motion} />
          )}
        </line>
        <line x1="67" y1="57" x2="82" y2={animated ? rest : top}>
          {animated && (
            <animate attributeName="y2" values={`${rest};${top};${top};${rest}`} {...motion} />
          )}
        </line>
      </g>

      {/* barbell */}
      <g transform={`translate(0 ${animated ? rest : top})`}>
        {animated && (
          <animateTransform
            attributeName="transform"
            type="translate"
            values={`0 ${rest};0 ${top};0 ${top};0 ${rest}`}
            {...motion}
          />
        )}
        <line className="tgwm-lifter__bar" x1="6" y1="0" x2="114" y2="0" />
        <g className="tgwm-lifter__plate">
          <rect x="12" y="-17" width="7" height="34" rx="2" />
          <rect x="21" y="-12" width="5" height="24" rx="2" />
          <rect x="101" y="-17" width="7" height="34" rx="2" />
          <rect x="94" y="-12" width="5" height="24" rx="2" />
        </g>
      </g>
    </svg>
  )
}
