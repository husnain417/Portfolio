// Detect device capabilities
const isLowEndDevice = () => {
    // Check if on client side
    if (typeof navigator === 'undefined') return false;

    const memory = navigator.deviceMemory; // GB
    const cores = navigator.hardwareConcurrency;
    const connection = navigator.connection?.effectiveType;

    return (
        (memory && memory < 4) || // Less than 4GB RAM
        (cores && cores < 4) ||   // Fewer than 4 CPU cores
        connection === '2g' || connection === 'slow-2g'
    );
};

export const PERFORMANCE_CONFIG = {
    // Animation settings
    REDUCED_MOTION: typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
    LOW_END_DEVICE: isLowEndDevice(),

    // Scroll settings
    SCROLL_DURATION: isLowEndDevice() ? 400 : 600,
    SCROLL_THROTTLE: 100,

    // Animation settings
    INTERSECTION_THRESHOLD: 0.1,
    INTERSECTION_ROOT_MARGIN: isLowEndDevice() ? '0px' : '50px',

    // SVG animation settings
    ENABLE_HEXAGONS: !isLowEndDevice(),
    HEXAGON_COUNT: isLowEndDevice() ? 2 : 4,

    // GSAP settings
    GSAP_STAGGER: isLowEndDevice() ? 0.03 : 0.05,
    GSAP_DURATION: isLowEndDevice() ? 0.3 : 0.5,
};

// Log device performance tier
console.log('Performance tier:', PERFORMANCE_CONFIG.LOW_END_DEVICE ? 'Low-end' : 'Standard');
