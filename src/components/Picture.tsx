import { imageAlt, imageInfo, type ImageName } from '@/data/images';

interface Props { name: ImageName; sizes: string; className?: string; priority?: boolean; decorative?: boolean }

export function Picture({ name, sizes, className = '', priority = false, decorative = false }: Props) {
  const { width, height, widths } = imageInfo[name];
  const set = (ext: string) => widths.map((w) => `/images/${name}-${w}.${ext} ${w}w`).join(', ');
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <img
        src={`/images/${name}-${widths[1] ?? widths[0]}.webp`} srcSet={set('webp')} sizes={sizes}
        width={width} height={height} alt={decorative ? '' : imageAlt[name]}
        loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async"
        className={`object-cover ${className}`}
      />
    </picture>
  );
}
