import React, { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';

const SPARKS = [
  { tx: '-22px', ty: '-36px', rot: '-16deg' },
  { tx: '0px', ty: '-44px', rot: '4deg' },
  { tx: '22px', ty: '-34px', rot: '16deg' },
  { tx: '-30px', ty: '-16px', rot: '-22deg' },
  { tx: '30px', ty: '-14px', rot: '22deg' }
];

export function FavoriteButton({ productId, productTitle }) {
  const { favorites, toggleFavorite } = useStore();
  const [burstId, setBurstId] = useState(0);
  const [showSparks, setShowSparks] = useState(false);
  const isFav = favorites.includes(productId);

  useEffect(() => {
    if (!showSparks) return undefined;
    const timer = setTimeout(() => setShowSparks(false), 1150);
    return () => clearTimeout(timer);
  }, [burstId, showSparks]);

  const handleClick = () => {
    toggleFavorite(productId);
    setBurstId((prev) => prev + 1);
    setShowSparks(true);
  };

  return (
    <button
      type="button"
      className={`fav-btn ${isFav ? 'is-favorite' : ''} ${showSparks ? 'is-animating' : ''}`}
      onClick={handleClick}
      aria-pressed={isFav}
      aria-label={isFav ? `Убрать «${productTitle}» из избранного` : `Добавить «${productTitle}» в избранное`}
      title={isFav ? 'Убрать из избранного' : 'В избранное'}
    >
      <span className="fav-btn__icon" aria-hidden="true">♥</span>
      {showSparks &&
        SPARKS.map((s, idx) => (
          <span
            key={`${burstId}-${idx}`}
            className="flying-heart"
            aria-hidden="true"
            style={{ '--tx': s.tx, '--ty': s.ty, '--rot': s.rot }}
          >
            ♥
          </span>
        ))}
    </button>
  );
}
