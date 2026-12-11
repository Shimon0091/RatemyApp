import { createElement } from 'react'
import { useInView } from '../../hooks/useInView'

/** Adds `is-in` once the block scrolls into view; only decoration reacts to it. */
export default function InView({ as = 'div', className = '', threshold, children, ...rest }) {
  const [ref, isIn] = useInView(threshold ? { threshold } : undefined)
  const classes = `${className} ${isIn ? 'is-in' : ''}`.trim()
  return createElement(as, { ref, className: classes, ...rest }, children)
}
