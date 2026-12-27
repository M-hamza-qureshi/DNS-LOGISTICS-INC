import { useState } from 'react';
import { Dimension, Ground, Wheel } from './parts';
import { Counter } from '../Counter';

type Part = 'upper' | 'lower' | 'total';

const legend: { part: Part; label: string; feet: number }[] = [
  { part: 'upper', label: 'Upper deck', feet: 10 },
  { part: 'lower', label: 'Lower deck', feet: 40 },
  { part: 'total', label: 'Total deck length', feet: 50 },
];

/** 14 units = 1 foot for both decks, so the 10:40 proportion is drawn true. */
export function HotshotDiagram({ compact = false, freight }: { compact?: boolean; freight?: number }) {
  const [active, setActive] = useState<Part>('total');
  const [preview, setPreview] = useState<Part | null>(null);
  const shown = preview ?? active;
  /** 14 units per foot. A short piece is drawn on the lower deck; anything over 40 FT visibly overhangs it. */
  const load = freight ? { width: freight * 14, x: 471 } : null;
  const over = (freight ?? 0) > 40;
  const deck = (part: Part) => ({ fill: shown === 'total' || shown === part ? '#E87524' : '#D8D8D2', transition: 'fill .3s' });

  return (
    <figure>
      <div className={`bg-white px-3 sm:px-8 ${load ? '' : 'border border-line'} ${compact ? 'py-3 lg:px-[1.6vw] lg:py-[1.6svh]' : 'py-6 sm:py-10'}`}>
        <svg viewBox={load ? '90 34 1100 326' : '90 34 960 326'} className="block h-auto w-full" fill="none" role="img"
          aria-label="Side profile of the hotshot: a Dodge Ram 5500 connected to a 50 foot trailer with a raised 10 foot upper deck at the front and a 40 foot lower deck behind it.">
          <Ground from={96} to={1044} />
          <Dimension x1={330} x2={1030} y={88} text="50 FT total deck length" shortText="50 FT total" drop={150} dim={shown !== 'total'} />
          <Dimension x1={330} x2={468} y={164} text="10 FT upper" shortText="10 FT" accent drop={204} dim={shown === 'lower'} />
          <Dimension x1={472} x2={1030} y={164} text="40 FT lower deck" shortText="40 FT lower" accent drop={242} dim={shown === 'upper'} />

          {/* Truck */}
          <path d="M284 236h156v10H284zM284 248h150v14H284z" fill="#D8D8D2" stroke="#171717" strokeWidth="2" />
          <path d="M112 272v-32q0-9 9-11l54-6 24-25q4-4 10-4h52q9 0 11 9l10 69z" fill="#F1F1EE" stroke="#171717" strokeWidth="2" strokeLinejoin="round" />
          <path d="M184 223l18-19h26v19zM236 204h22q5 0 6 5l3 14h-31z" fill="#FFFFFF" stroke="#171717" strokeWidth="1.5" />
          <path d="M232 204v66M180 224v46" stroke="#9A9A96" strokeWidth="1.5" />
          <path d="M290 236v-36h6v36" stroke="#171717" strokeWidth="2.5" />
          <path d="M112 242h10v11h-10z" fill="#E87524" />
          <Wheel x={152} r={20} /><Wheel x={380} r={20} />

          {/* Truck connection */}
          <path d="M369 216h14v20h-14z" fill="#454545" />
          <circle cx="376" cy="236" r="5" fill="#171717" />
          <g className="hidden sm:block">
            <path d="M376 236L330 316v14" stroke="#454545" strokeWidth="1.5" />
            <text x="322" y="350" textAnchor="middle" className="fill-ink font-head text-[17px] font-medium">Truck connection</text>
            <text x="164" y="350" textAnchor="middle" className="fill-graphite font-head text-[17px] font-medium">Dodge Ram 5500</text>
          </g>

          {/* Trailer */}
          <path d="M458 216h12v40h-12z" fill="#454545" />
          <path d="M470 256h556v8H480z" fill="#D8D8D2" stroke="#9A9A96" strokeWidth="1.5" />
          <path d="M330 204h140v12H330z" style={deck('upper')} />
          <path d="M470 244h560v12H470z" style={deck('lower')} />
          {load && (
            <g>
              <rect x={load.x} y={194} width={load.width} height={50} fill={over ? '#FFFFFF' : '#292929'} stroke="#171717" strokeWidth="2" strokeDasharray={over ? '8 6' : undefined} />
              {load.width > 60 && <text x={load.x + load.width / 2} y={228} textAnchor="middle" className={`font-industrial text-[26px] font-semibold ${over ? 'fill-ink' : 'fill-white'}`}>{freight} FT</text>}
            </g>
          )}
          <Wheel x={846} r={17} /><Wheel x={890} r={17} />
        </svg>
      </div>
      <div className={`grid grid-cols-3 ${load ? 'hidden' : 'border-x border-b border-line'}`} role="group" aria-label="Highlight part of the deck">
        {legend.map(({ part, label, feet }) => (
          <button key={part} type="button" aria-pressed={active === part} onClick={() => setActive(part)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setPreview(part)} onPointerLeave={() => setPreview(null)}
            className={`group relative border-r border-line px-3 py-4 text-left transition-colors last:border-r-0 hover:bg-soft aria-pressed:bg-soft sm:px-8 ${compact ? 'max-lg:py-2.5 lg:px-[1.4vw] lg:py-[1.5svh]' : 'sm:py-6'}`}>
            <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-orange transition-transform duration-500 group-aria-pressed:scale-x-100" />
            <span className={`industrial block text-3xl ${compact ? 'sm:text-4xl lg:text-[min(2.6vw,4.8svh)]' : 'sm:text-6xl'}`}><Counter to={feet} /> <span className="text-orange">FT</span></span>
            <span className="mt-1.5 block text-sm text-graphite">{label}</span>
          </button>
        ))}
      </div>
      <figcaption className={`mt-3 text-sm text-mute ${compact || load ? 'hidden' : ''}`}>Deck lengths drawn in proportion. Truck and running gear are illustrative.</figcaption>
    </figure>
  );
}
