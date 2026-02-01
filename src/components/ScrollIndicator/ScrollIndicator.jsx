import React, { useState, useEffect } from 'react'
import '../../styles/ScrollIndicator.css'
import { scrollToElement } from '../../utils/smoothScroll'

const ScrollIndicator = () => {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    let ticking = false;
    let lastScrollY = 0;

    const handleScroll = () => {
      lastScrollY = window.scrollY;

      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(lastScrollY > 100);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleClick = () => {
    if (isScrolled) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      scrollToElement('skills-section', 1000)
    }
  }

  return (
    <div className={`scroll-indicator ${isScrolled ? 'scrolled' : ''}`} onClick={handleClick}>
      <div className="scroll-circle">
        <svg className="scroll-text" viewBox="0 0 120 120">
          <path
            id="curve"
            d="M 60,60 m -50,0 a 50,50 0 1,1 100,0 a 50,50 0 1,1 -100,0"
            fill="transparent"
          />
          <text>
            <textPath href="#curve" startOffset="0%">
              {isScrolled
                ? 'BACK TO TOP • BACK TO TOP •'
                : 'SCROLL DOWN • SCROLL DOWN •'}
            </textPath>
          </text>
        </svg>
        <div className="scroll-arrow">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 5v14M5 12l7 7 7-7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}

export default ScrollIndicator
