import { useInView } from '../../../hooks/useInView'

/** Adds `is-in` once the block scrolls into view; only decoration reacts to it. */
export default function InView({ as: Tag = 'div', className = '', threshold, children, ...rest }) {
  const [ref, isIn] = useInView(threshold ? { threshold } : undefined)
  return (
    <Tag ref={ref} className={`${className} ${isIn ? 'is-in' : ''}`.trim()} {...rest}>
      {children}
    </Tag>
  )
}
