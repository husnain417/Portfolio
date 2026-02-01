import React, { useEffect, useRef, useState } from 'react';
import { PERFORMANCE_CONFIG } from '../../utils/performanceConfig';
import '../../styles/GeometricBackground.css';

const GeometricBackground = () => {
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

  return (
    <div
      ref={containerRef}
      className={`geometric-bg ${isVisible ? 'active' : 'paused'}`}
    >
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <g
          className="hex-group"
          style={{ animationPlayState: isVisible ? 'running' : 'paused' }}
        >
          <path className="hex-network" d="M100,50 L150,80 L150,140 L100,170 L50,140 L50,80 Z" />
          <path className="hex-network" d="M250,100 L300,130 L300,190 L250,220 L200,190 L200,130 Z" />
        </g>
        <g
          className="hex-group"
          style={{ animationPlayState: isVisible ? 'running' : 'paused' }}
        >
          <path className="hex-network" d="M400,80 L450,110 L450,170 L400,200 L350,170 L350,110 Z" />
          <path className="hex-network" d="M550,50 L600,80 L600,140 L550,170 L500,140 L500,80 Z" />
        </g>
      </svg>
    </div>
  );
};

export default GeometricBackground;
