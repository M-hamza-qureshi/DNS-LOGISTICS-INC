import { useState } from 'react';
import { HotshotDiagram } from './HotshotDiagram';

/** Only states what follows from the two deck lengths. Everything else needs a person to check it. */
const verdict = (ft: number) =>
  ft <= 10 ? { title: 'Fits either deck by length', text: 'At this length it can ride on the 10 FT upper deck or the 40 FT lower deck.' }
  : ft <= 40 ? { title: 'Fits the lower deck by length', text: `That leaves ${40 - ft} FT of the lower deck, plus the 10 FT upper deck, for anything else.` }
  : ft <= 43 ? { title: 'Longer than the lower deck', text: 'Our 53 FT step deck has a 43 FT lower deck, which is long enough for this piece.' }
  : { title: 'Longer than the lower deck', text: 'This is also longer than the 43 FT lower deck on our 53 FT step deck. Call us to talk through the options.' };

export function FreightFit() {
  const [feet, setFeet] = useState(24);
  const v = verdict(feet);
  return (
    <div className="border border-line bg-white">
      <HotshotDiagram freight={feet} />
      <div className="grid gap-x-12 gap-y-6 border-t border-line p-5 sm:p-8 lg:grid-cols-2 lg:items-center">
        <div>
          <label htmlFor="freight-length" className="flex items-baseline justify-between gap-4 font-head text-lg font-semibold text-ink">How long is your piece?<output htmlFor="freight-length" className="industrial text-4xl whitespace-nowrap tabular-nums lg:text-5xl">{feet} <span className="text-orange">FT</span></output></label>
          <input id="freight-length" type="range" min={1} max={50} value={feet} onChange={(e) => setFeet(+e.target.value)} aria-valuetext={`${feet} feet`} className="range mt-4" style={{ '--at': `${((feet - 1) / 49) * 100}%` } as object} />
        </div>
        <div aria-live="polite">
          <p className="heading text-xl lg:text-2xl">{v.title}</p>
          <p className="mt-2 leading-relaxed">{v.text}</p>
          <p className="mt-2 text-sm text-mute">Length only. Width, height, weight and securement still need our review.</p>
        </div>
      </div>
    </div>
  );
}
