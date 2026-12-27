import { m } from 'framer-motion';
import { heavyEase } from '@/utils/motion';

export const GROUND = 300;
const body = { fill: '#F1F1EE', stroke: '#171717', strokeWidth: 2, strokeLinejoin: 'round' as const };

export function Wheel({ x, r }: { x: number; r: number }) {
  const y = GROUND - r;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#292929" stroke="#171717" strokeWidth="2.5" />
      <circle cx={x} cy={y} r={r * 0.5} fill="#E9E9E5" stroke="#9A9A96" strokeWidth="1.5" />
      <circle cx={x} cy={y} r={r * 0.14} fill="#454545" />
    </g>
  );
}

export const Ground = ({ from, to }: { from: number; to: number }) => (
  <path d={`M${from} ${GROUND + 1}H${to}`} stroke="#9A9A96" strokeOpacity="0.5" strokeWidth="1.5" />
);

/** Dimension line that draws itself, with end ticks. Labels grow on phones so they stay readable. */
export function Dimension({ x1, x2, y, text, shortText, accent = false, drop, dim = false }: {
  x1: number; x2: number; y: number; text: string; shortText?: string; accent?: boolean; drop: number; dim?: boolean;
}) {
  const color = accent ? '#E87524' : '#171717';
  const label = 'fill-current font-industrial font-semibold';
  return (
    <g style={{ color, opacity: dim ? 0.25 : 1, transition: 'opacity .3s' }}>
      <path d={`M${x1} ${y}V${drop}M${x2} ${y}V${drop}`} stroke="#9A9A96" strokeOpacity="0.45" strokeDasharray="3 5" />
      <m.path d={`M${x1} ${y - 8}V${y + 8}M${x1} ${y}H${x2}M${x2} ${y - 8}V${y + 8}`} stroke={color} strokeWidth="3" fill="none"
        initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 1.2, delay: 0.3, ease: heavyEase }} />
      <text x={(x1 + x2) / 2} y={y - 14} textAnchor="middle" className={`${label} hidden text-[28px] sm:block`}>{text}</text>
      <text x={(x1 + x2) / 2} y={y - 14} textAnchor="middle" className={`${label} text-[44px] sm:hidden`}>{shortText ?? text}</text>
    </g>
  );
}

/** Conventional-cab tractor, facing left. The fifth wheel sits near x=325. */
export function Tractor() {
  return (
    <g>
      <path d="M286 256h100v10H286z" {...body} fill="#D8D8D2" />
      <path d="M92 272v-34q0-8 8-9l76-9 14-34h16l6-22q2-6 9-7l62-5q9 0 9 9v111z" {...body} />
      <path d="M187 220l9-26h26v26z" fill="#FFFFFF" stroke="#171717" strokeWidth="1.5" />
      <path d="M232 192v76M176 220v50" stroke="#9A9A96" strokeWidth="1.5" />
      <path d="M297 262V136" stroke="#171717" strokeWidth="5" />
      <path d="M92 240h10v24H92z" fill="#E87524" />
      <path d="M312 256l8-10h22l8 10z" fill="#9A9A96" />
      <Wheel x={138} r={19} /><Wheel x={312} r={19} /><Wheel x={356} r={19} />
    </g>
  );
}
