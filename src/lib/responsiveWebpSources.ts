import { ASSETS } from '../data/seedCatalog';

interface ResponsiveWebpSource {
  src: string;
  width: number;
}

interface ResponsiveWebpImage {
  sizes: string;
  sources: ResponsiveWebpSource[];
}

const sourceWidths: Record<
  string,
  { width: number; sizes: string; outputPath?: string }
> = {
  [ASSETS.heroShowroom]: {
    width: 1376,
    sizes: '100vw',
    outputPath: '/assets/hero-showroom-backdrop',
  },
  [ASSETS.portrait]: { width: 573, sizes: '(max-width: 768px) 80vw, 448px' },
  [ASSETS.omodaO4Ev]: { width: 1152, sizes: '(max-width: 768px) 100vw, 58vw' },
  [ASSETS.jaecooJ5Ev]: { width: 1152, sizes: '(max-width: 768px) 100vw, 58vw' },
  [ASSETS.jaecooJ7Shs]: { width: 1248, sizes: '(max-width: 768px) 100vw, 58vw' },
  [ASSETS.jaecooJ7ShsPhev]: { width: 1248, sizes: '(max-width: 768px) 100vw, 58vw' },
  [ASSETS.jaecooJ7ShsSivp]: { width: 1248, sizes: '(max-width: 768px) 100vw, 58vw' },
  [ASSETS.jaecooJ7ShsArdis]: { width: 1248, sizes: '(max-width: 768px) 100vw, 58vw' },
  [ASSETS.jaecooJ8IceArdis]: { width: 1248, sizes: '(max-width: 768px) 100vw, 58vw' },
  [ASSETS.jaecooJ8ShsArdis]: { width: 1248, sizes: '(max-width: 768px) 100vw, 58vw' },
  [ASSETS.suvInterior]: { width: 1248, sizes: '(max-width: 768px) 100vw, 58vw' },
};

export function getResponsiveWebpImage(src?: string): ResponsiveWebpImage | null {
  if (!src) return null;
  const dimensions = sourceWidths[src];
  if (!dimensions) return null;

  const imagePath =
    dimensions.outputPath || src.replace(/\.(?:jpe?g|png)$/i, '');
  const sources =
    dimensions.width <= 640
      ? [{ src: `${imagePath}-${dimensions.width}.webp`, width: dimensions.width }]
      : [
          { src: `${imagePath}-640.webp`, width: 640 },
          { src: `${imagePath}-${dimensions.width}.webp`, width: dimensions.width },
        ];
  return {
    sizes: dimensions.sizes,
    sources,
  };
}
