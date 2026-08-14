export function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-bone-dim">
      <div className="relative h-10 w-10">
        <span className="absolute inset-0 rounded-full border-2 border-bone/10" />
        <span className="absolute inset-0 rounded-full border-2 border-t-moss border-transparent animate-spin" />
      </div>
      <p className="font-mono text-xs uppercase tracking-widest">{label}&hellip;</p>
    </div>
  );
}

export function EmptyState({
  title,
  hint,
}: {
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-20 text-center px-6">
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="mb-2 opacity-40">
        <circle cx="20" cy="10" r="3" stroke="#8AAE79" strokeWidth="1.5" />
        <path d="M20 13 L20 22 M20 22 L12 30 M20 22 L28 30" stroke="#8AAE79" strokeWidth="1.5" />
        <circle cx="12" cy="32" r="2.2" stroke="#8AAE79" strokeWidth="1.5" />
        <circle cx="28" cy="32" r="2.2" stroke="#8AAE79" strokeWidth="1.5" />
      </svg>
      <p className="font-display text-lg text-bone">{title}</p>
      {hint && <p className="text-sm text-bone-dim max-w-sm">{hint}</p>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-center px-6">
      <div className="badge badge-severity-high">Connection issue</div>
      <p className="font-display text-lg text-bone max-w-md">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary mt-1">
          Try again
        </button>
      )}
    </div>
  );
}
