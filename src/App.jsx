import React, { useEffect, useState } from 'react';
import Home from './pages/Home';

function App() {
  const [gsapReady, setGsapReady] = useState(false);

  useEffect(() => {
    // Initialize utilities with proper error handling
    const initUtils = async () => {
      try {
        const { init } = await import('./utils/main');
        await init();
        setGsapReady(true);
      } catch (error) {
        console.warn('Some utilities failed to load:', error);
        setGsapReady(true); // Continue anyway
      }
    };

    // Add small delay to let DOM settle
    const timeoutId = setTimeout(initUtils, 50);

    return () => clearTimeout(timeoutId);
  }, []);

  // Performance monitoring
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      let lastTime = performance.now();
      let frames = 0;

      const measureFPS = () => {
        frames++;
        const currentTime = performance.now();

        if (currentTime >= lastTime + 1000) {
          const fps = Math.round((frames * 1000) / (currentTime - lastTime));
          if (fps < 30) {
            console.warn(`Low FPS detected: ${fps}`);
          }
          frames = 0;
          lastTime = currentTime;
        }

        requestAnimationFrame(measureFPS);
      };

      requestAnimationFrame(measureFPS);
    }
  }, []);

  return <Home />;
}

export default App;
