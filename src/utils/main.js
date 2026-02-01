// Main initialization file - similar to main.js in the original HTML
import { smoothScroll, scrollToElement } from './smoothScroll'

// Initialize on DOM ready
export const init = () => {
  // Try to initialize GSAP if available
  try {
    import('./gsap').then(({ initScrollAnimations }) => {
      initScrollAnimations()
    })
  } catch (error) {
    console.warn('GSAP not available')
  }

  // Setup smooth scroll for anchor links (works without GSAP)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href')
      if (href && href !== '#') {
        e.preventDefault()
        scrollToElement(href.substring(1))
      }
    })
  })

  // Initialize any other plugins here
  console.log('Portfolio initialized')
}

// Auto-initialize when imported
if (typeof window !== 'undefined') {
  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init)
  } else {
    init()
  }
}

export default init
