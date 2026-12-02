import React, { useEffect, useState } from 'react';
import { buildImageUrl, createFallbackCoverSvg } from '../data/products.js';

export function ResponsiveImage({
  photoId,
  alt,
  fallbackTitle = 'ShopProject',
  fallbackSku = 'UI KIT',
  className = '',
  sizes = '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw',
  width = 640,
  height = 400,
  lazy = true
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [photoId]);

  if (failed) {
    return (
      <img
        src={createFallbackCoverSvg(fallbackSku, fallbackTitle)}
        alt={alt}
        width={width}
        height={height}
        className={className}
      />
    );
  }

  const webpSrcSet = [480, 640, 960]
    .map((w) => `${buildImageUrl(photoId, w, 'webp')} ${w}w`)
    .join(', ');
  const jpgSrcSet = [480, 640, 960]
    .map((w) => `${buildImageUrl(photoId, w, 'jpg')} ${w}w`)
    .join(', ');

  return (
    <picture>
      <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
      <img
        src={buildImageUrl(photoId, 640, 'jpg')}
        srcSet={jpgSrcSet}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        loading={lazy ? 'lazy' : 'eager'}
        className={className}
        onError={() => setFailed(true)}
      />
    </picture>
  );
}
