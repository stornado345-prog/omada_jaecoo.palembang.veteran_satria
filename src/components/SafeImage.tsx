import { CarFront } from 'lucide-react';
import { useState } from 'react';
import { withBasePath } from '../lib/assets';
import { getResponsiveWebpImage } from '../lib/responsiveWebpSources';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
  fetchPriority = 'auto',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#06172F] via-[#0A254D] to-[#0755B8] text-white/80 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <CarFront className="w-10 h-10 mb-2 opacity-70" strokeWidth={1.5} />
        {fallbackTitle ? (
          <span className="text-xs font-medium tracking-wide text-white/90">
            {fallbackTitle}
          </span>
        ) : null}
      </div>
    );
  }

  const responsiveWebp = getResponsiveWebpImage(src);
  const webpSrcSet = responsiveWebp?.sources
    .map(({ src: source, width }) => `${withBasePath(source)} ${width}w`)
    .join(', ');

  return (
    <picture className="block w-full h-full">
      {webpSrcSet ? (
        <source
          type="image/webp"
          srcSet={webpSrcSet}
          sizes={responsiveWebp?.sizes}
        />
      ) : null}
      <img
        src={withBasePath(src)}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
      />
    </picture>
  );
}
