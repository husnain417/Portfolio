import React, { useEffect, useRef, useState } from 'react';
import { PERFORMANCE_CONFIG } from '../../utils/performanceConfig';
import '../../styles/SpinningHexagons.css';

const SpinningHexagons = () => {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        threshold: PERFORMANCE_CONFIG.INTERSECTION_THRESHOLD,
        rootMargin: PERFORMANCE_CONFIG.INTERSECTION_ROOT_MARGIN
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      if (containerRef.current) {
        observer.unobserve(containerRef.current);
      }
    };
  }, []);

  if (!PERFORMANCE_CONFIG.ENABLE_HEXAGONS) return null;

  const allHexagons = [
    { id: 1, animation: 'spinSlow1', duration: '50s', direction: 'normal' },
    { id: 2, animation: 'spinSlow2', duration: '45s', direction: 'reverse' },
    { id: 3, animation: 'spinSlow3', duration: '55s', direction: 'normal', mobileHide: true },
    { id: 4, animation: 'spinSlow4', duration: '48s', direction: 'reverse', mobileHide: true }
  ];

  const hexagons = allHexagons.slice(0, PERFORMANCE_CONFIG.HEXAGON_COUNT);

  return (
    <div
      ref={containerRef}
      className={`spinning-hexagons ${isVisible ? 'active' : 'paused'}`}
    >
      {hexagons.map((hex) => (
        <div
          key={hex.id}
          className={`hex-spinner hex-spinner-${hex.id} ${hex.mobileHide ? 'mobile-hide' : ''}`}
          style={{
            animationPlayState: isVisible ? 'running' : 'paused'
          }}
        >
          <svg viewBox="0 0 200 200">
            <polygon
              className="spinning-hex-outline"
              points="100,10 173,55 173,145 100,190 27,145 27,55"
            />
          </svg>
        </div>
      ))}
    </div>
  );
};

export default SpinningHexagons;
