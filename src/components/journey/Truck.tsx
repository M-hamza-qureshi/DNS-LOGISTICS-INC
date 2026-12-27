/** Side-profile step deck cut-out. Wheel positions are measured from the photograph, in % of its box. */
const wheels = [[92.27, 86.4], [61.89, 85.59], [54.31, 85.42], [12.77, 85.75], [6.41, 85.75]];
const RIM = 4.5;
const RATIO = 2388 / 614;
/** Tyre circumference as a share of the truck's width, so wheels roll true to the distance covered. */
export const ROLL = Math.PI * 0.0687;

export function Truck({ className = '', sizes, label }: { className?: string; sizes: string; label?: string }) {
  const photo = {
    src: '/images/truck-1600.webp', srcSet: [900, 1600, 2388].map((w) => `/images/truck-${w}.webp ${w}w`).join(', '),
    sizes, width: 2388, height: 614, decoding: 'async' as const, draggable: false,
  };
  return (
    <div className={`pointer-events-none select-none ${className}`} style={{ aspectRatio: RATIO }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <span className="absolute inset-x-[1%] -bottom-[3%] h-[9%] rounded-[50%] bg-ink/45 blur-[6px]" />
      <img {...photo} alt="" className="absolute inset-0 h-full w-full" />
      {/* The sprung mass: everything above the axles, free to move a pixel or two on its own. */}
      <img {...photo} alt="" data-body className="absolute inset-0 h-full w-full [clip-path:inset(0_0_30%_0)]" />
      {wheels.map(([x, y]) => (
        <img key={x} src="/images/rim-160.webp" alt="" width="160" height="160" data-rim draggable={false} className="absolute h-auto"
          style={{ width: `${RIM}%`, left: `${x - RIM / 2}%`, top: `${y - (RIM * RATIO) / 2}%` }} />
      ))}
    </div>
  );
}
