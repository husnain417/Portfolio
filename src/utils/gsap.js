import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

// Smooth scroll function
export const smoothScrollTo = (target, duration = 1) => {
  gsap.to(window, {
    duration,
    scrollTo: {
      y: target,
      autoKill: false,
    },
    ease: 'power2.inOut',
  })
}

// Initialize scroll animations
export const initScrollAnimations = () => {
  // You can add custom scroll-triggered animations here
  ScrollTrigger.refresh()
}

// Fade in animation
export const fadeIn = (element, delay = 0) => {
  gsap.from(element, {
    opacity: 0,
    y: 30,
    duration: 0.8,
    delay,
    ease: 'power2.out',
  })
}

// Fade in on scroll - optimized version
export const fadeInOnScroll = (element) => {
  if (!element) return

  // Set initial state
  gsap.set(element, { opacity: 0, y: 30 })

  // Create animation with ScrollTrigger
  ScrollTrigger.create({
    trigger: element,
    start: 'top 90%',
    once: true,
    onEnter: () => {
      element.style.willChange = 'opacity, transform'
      gsap.to(element, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out',
        onComplete: () => {
          element.style.willChange = 'auto'
        },
      })
    },
  })
}

// Batch fade in for lists (High Performance)
export const fadeInBatch = (elements, interval = 0.1) => {
  if (!elements || elements.length === 0) return

  // Set initial state
  gsap.set(elements, { opacity: 0, y: 30 })

  ScrollTrigger.batch(elements, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out',
        stagger: interval,
        onStart: () => {
          batch.forEach((el) => (el.style.willChange = 'opacity, transform'))
        },
        onComplete: () => {
          batch.forEach((el) => (el.style.willChange = 'auto'))
        },
      })
    },
  })
}

export default gsap
