import { m } from 'framer-motion';
import { Dimension, Ground, Tractor, Wheel } from './parts';

/** Simple side profile for the 53 ft step deck and for power only. */
export function ProfileDiagram({ kind }: { kind: 'step-deck-53' | 'power-only' }) {
  const step = kind === 'step-deck-53';
  return (
    <figure>
      <div className="border border-line bg-white px-3 py-5 sm:px-6">
        <svg viewBox={step ? '80 4 830 312' : '80 60 830 256'} className="block h-auto w-full" fill="none" role="img"
          aria-label={step ? 'Side profile of a tractor pulling a 53 foot step deck trailer with a 10 foot upper deck at the front and a 43 foot lower deck behind it.' : 'Side profile of our power unit connected to a customer-supplied trailer, shown as a dashed outline.'}>
          <Ground from={84} to={906} />
          <Tractor />
          {step ? (
            <>
              {/* 11 units per foot, so the two decks are drawn to scale. */}
              <Dimension x1={306} x2={889} y={62} text="53 FT trailer" shortText="53 FT" drop={100} />
              <Dimension x1={306} x2={414} y={136} text="10 FT upper" shortText="10 FT" accent drop={226} />
              <Dimension x1={418} x2={889} y={136} text="43 FT lower deck" shortText="43 FT lower" accent drop={256} />
              <path d="M404 238h12v34h-12z" fill="#454545" />
              <path d="M416 270h466v7H426z" fill="#D8D8D2" stroke="#9A9A96" strokeWidth="1.5" />
              <path d="M306 228h110v12H306zM416 258h473v12H416z" fill="#E87524" />
              <Wheel x={792} r={16} /><Wheel x={832} r={16} />
            </>
          ) : (
            <>
              <m.rect x="308" y="130" width="580" height="116" fill="#E87524" fillOpacity="0.07" stroke="#E87524" strokeWidth="2.5" strokeDasharray="10 8"
                initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.3 }} />
              <text x="598" y="202" textAnchor="middle" className="fill-burnt font-industrial font-semibold text-[44px]">Your trailer</text>
              <g opacity="0.55"><Wheel x={792} r={17} /><Wheel x={834} r={17} /></g>
            </>
          )}
        </svg>
      </div>
      <figcaption className="mt-3 text-sm text-mute">
        {step ? 'Illustrative profile. Deck lengths are to scale. Call to confirm deck heights for your load.' : 'Illustrative profile. Tell us your trailer type so we can confirm compatibility.'}
      </figcaption>
    </figure>
  );
}
