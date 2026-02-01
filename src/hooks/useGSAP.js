import { useEffect, useRef } from 'react'
import { initScrollAnimations, fadeInOnScroll } from '../utils/gsap'

export const useGSAP = (callback, deps = []) => {
  const elementRef = useRef(null)

  useEffect(() => {
    if (elementRef.current && callback) {
      callback(elementRef.current)
    }
    initScrollAnimations()
  }, deps)

  return elementRef
}

export const useFadeInOnScroll = () => {
  const elementRef = useRef(null)

  useEffect(() => {
    if (elementRef.current) {
      fadeInOnScroll(elementRef.current)
    }
  }, [])

  return elementRef
}
