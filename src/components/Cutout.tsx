import cutouts from '@/data/cutout-manifest.json';
import { imageAlt } from '@/data/images';

export type CutoutName = keyof typeof cutouts;
interface Props { name: CutoutName; sizes: string; className?: string; priority?: boolean; decorative?: boolean }

/** A whole truck on a transparent background, so it can stand in front of type or on solid colour. */
export function Cutout({ name, sizes, className = '', priority = false, decorative = false }: Props) {
  const { width, height, widths } = cutouts[name];
  return (
    <img
      src={`/images/cut-${name}-${widths[1]}.webp`} srcSet={widths.map((w) => `/images/cut-${name}-${w}.webp ${w}w`).join(', ')} sizes={sizes}
      width={width} height={height} alt={decorative ? '' : imageAlt[name]} draggable={false}
      loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async"
      className={`h-auto w-full select-none ${className}`}
    />
  );
}
