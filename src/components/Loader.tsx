export function Loader({ label = 'Loading...' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="loader">
      <span className="spinner" />
      <span>{label}</span>
    </div>
  )
}
