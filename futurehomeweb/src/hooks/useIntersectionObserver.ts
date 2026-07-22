import { useEffect, useRef, useState } from 'react'

interface IntersectionOptions {
  threshold?: number | number[]
  root?: Element | null
  rootMargin?: string
  triggerOnce?: boolean
}

/**
 * Observe element intersection with viewport.
 * Useful for lazy loading, scroll animations, and infinite scroll.
 */
export function useIntersectionObserver<T extends Element = HTMLDivElement>(
  options: IntersectionOptions = {}
) {
  const { threshold = 0, root = null, rootMargin = '0px', triggerOnce = false } = options

  const ref = useRef<T>(null)
  const [isIntersecting, setIsIntersecting] = useState(false)
  const [hasIntersected, setHasIntersected] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        const intersecting = entry.isIntersecting

        if (intersecting) {
          setIsIntersecting(true)
          setHasIntersected(true)
          if (triggerOnce) observer.disconnect()
        } else if (!triggerOnce) {
          setIsIntersecting(false)
        }
      },
      { threshold, root, rootMargin }
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [threshold, root, rootMargin, triggerOnce])

  return { ref, isIntersecting, hasIntersected }
}
