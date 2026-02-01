let currentAnimation = null;

export const smoothScroll = (target, duration = 600) => {
  // Cancel any ongoing scroll animation
  if (currentAnimation) {
    cancelAnimationFrame(currentAnimation);
    currentAnimation = null;
  }

  const targetElement = typeof target === 'string' ? document.querySelector(target) : target;
  if (!targetElement) {
    console.warn('Scroll target not found:', target);
    return;
  }

  const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
  const startPosition = window.pageYOffset;
  const distance = targetPosition - startPosition;
  let startTime = null;
  let userScrolled = false;

  // Detect user scroll interruption
  const handleUserScroll = () => {
    userScrolled = true;
    if (currentAnimation) {
      cancelAnimationFrame(currentAnimation);
      currentAnimation = null;
    }
    window.removeEventListener('wheel', handleUserScroll);
    window.removeEventListener('touchmove', handleUserScroll);
  };

  window.addEventListener('wheel', handleUserScroll, { passive: true });
  window.addEventListener('touchmove', handleUserScroll, { passive: true });

  const easeInOutQuad = (t) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

  const animation = (currentTime) => {
    if (userScrolled) return;

    if (startTime === null) startTime = currentTime;
    const timeElapsed = currentTime - startTime;
    const progress = Math.min(timeElapsed / duration, 1);
    const ease = easeInOutQuad(progress);

    window.scrollTo(0, startPosition + distance * ease);

    if (timeElapsed < duration && !userScrolled) {
      currentAnimation = requestAnimationFrame(animation);
    } else {
      window.removeEventListener('wheel', handleUserScroll);
      window.removeEventListener('touchmove', handleUserScroll);
      currentAnimation = null;
    }
  };

  currentAnimation = requestAnimationFrame(animation);
};

// Scroll to element by ID
export const scrollToElement = (elementId, duration = 600) => {
  const element = document.getElementById(elementId)
  if (element) {
    smoothScroll(element, duration)
  }
}

// Scroll to top
export const scrollToTop = (duration = 600) => {
  smoothScroll(0, duration)
}
