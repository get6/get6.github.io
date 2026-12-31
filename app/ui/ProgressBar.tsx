export default function ProgressBar() {
  return (
    <div className="absolute w-full">
      <div className="h-1 overflow-hidden bg-brand-tag dark:bg-brand-card">
        <div className="animate-progress origin-left-right h-full bg-brand-link" />
      </div>
    </div>
  )
}
