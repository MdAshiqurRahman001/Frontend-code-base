/**
 * Shared loading / empty / error / demo-preview blocks for screens that load
 * server data (rules: src/RULEBOOK.md "Screen states").
 */
import { AlertTriangle, Inbox, Loader2, RotateCw, FlaskConical } from "lucide-react";
import { getApiErrorMessage } from "@/utils/apiError";
import { cn } from "@/lib/utils";

const box =
  "flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-100 bg-white px-6 py-14 text-center shadow-xs";

export function QueryLoading({ label = "Loading...", className }: { label?: string; className?: string }) {
  return (
    <div className={cn(box, className)} role="status" aria-live="polite">
      <Loader2 size={24} className="animate-spin text-indigo-500" />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  );
}

export function QueryEmpty({
  message,
  action,
  className,
}: {
  message: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(box, className)}>
      <Inbox size={28} className="text-slate-300" />
      <p className="text-sm text-slate-500">{message}</p>
      {action}
    </div>
  );
}

interface QueryErrorProps {
  error?: unknown;
  title?: string;
  fallback?: string;
  onRetry: () => void;
  /** Offered only on screens whose API contract is unconfirmed. */
  onShowDemo?: () => void;
  className?: string;
}

export function QueryError({
  error,
  title = "Could not load data",
  fallback = "The server did not answer. Check your connection and try again.",
  onRetry,
  onShowDemo,
  className,
}: QueryErrorProps) {
  return (
    <div className={cn(box, "border-rose-100", className)} role="alert">
      <AlertTriangle size={28} className="text-rose-500" />
      <div>
        <p className="text-sm font-semibold text-slate-800">{title}</p>
        <p className="mt-1 text-sm text-slate-500">{getApiErrorMessage(error, fallback)}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
        >
          <RotateCw size={14} /> Retry
        </button>
        {onShowDemo && (
          <button
            type="button"
            onClick={onShowDemo}
            className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Show demo preview
          </button>
        )}
      </div>
    </div>
  );
}

/** Marks a screen that is showing local fixtures instead of server data. */
export function DemoPreviewBanner({ onRetry, className }: { onRetry?: () => void; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800",
        className
      )}
      role="status"
    >
      <span className="inline-flex items-center gap-2 font-medium">
        <FlaskConical size={14} /> Demo preview: sample data from the starter. Changes are not saved.
      </span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="font-semibold underline cursor-pointer">
          Load live data
        </button>
      )}
    </div>
  );
}

export const DEMO_NOT_SAVED = "Demo preview: not saved.";
