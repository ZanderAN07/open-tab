import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/utils/cn';

export function ToastContainer() {
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 right-4 z-50 flex flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'pointer-events-auto flex w-72 items-start gap-2.5 rounded-md border bg-[var(--bg-surface)] px-3 py-2.5 text-xs shadow-lg',
            toast.variant === 'error'
              ? 'border-[var(--danger)]/40'
              : toast.variant === 'success'
                ? 'border-[var(--accent-border)]'
                : 'border-[var(--border-subtle)]',
          )}
        >
          {toast.variant === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
          ) : toast.variant === 'error' ? (
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--danger)]" />
          ) : (
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
          )}
          <div className="min-w-0 flex-1">
            <p className="font-medium text-[var(--text-primary)]">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{toast.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
