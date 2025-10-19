import { useEffect, useRef } from 'react'

export function FiltersDropdown({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('click', onDoc)
    return () => document.removeEventListener('click', onDoc)
  }, [onClose])
  return (
    <div className="dropdown" ref={ref} role="menu">
      <button className="dropdownItem">Filter 1</button>
      <button className="dropdownItem">Filter 2</button>
      <button className="dropdownItem">Filter 3</button>
      <button className="dropdownItem">Filter 4</button>
    </div>
  )
}
