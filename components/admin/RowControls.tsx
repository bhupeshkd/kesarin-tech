import { ArrowDown, ArrowUp, Eye, EyeOff, Trash2 } from "lucide-react";
import { IconButton } from "@/components/admin/ui";

/**
 * Server-rendered row controls — plain forms, no client JS required.
 * Each button posts to a Server Action; the page re-renders with fresh data.
 * Disabled state for first/last rows is computed by the parent page.
 */

export function ReorderButtons({
  ids,
  index,
  reorderAction,
  label,
}: {
  /** Full ordered id list for this collection. */
  ids: string[];
  /** Index of the row being rendered. */
  index: number;
  reorderAction: (formData: FormData) => Promise<void>;
  label: string;
}) {
  const swapWith = (other: number): string => {
    if (other < 0 || other >= ids.length) return ids.join(",");
    const next = [...ids];
    const tmp = next[index];
    next[index] = next[other];
    next[other] = tmp;
    return next.join(",");
  };

  return (
    <div className="flex items-center gap-1.5">
      <form action={reorderAction}>
        <input type="hidden" name="ids" value={swapWith(index - 1)} />
        <IconButton label={`Move ${label} up`} disabled={index === 0}>
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </IconButton>
      </form>
      <form action={reorderAction}>
        <input type="hidden" name="ids" value={swapWith(index + 1)} />
        <IconButton label={`Move ${label} down`} disabled={index >= ids.length - 1}>
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </IconButton>
      </form>
    </div>
  );
}

export function ToggleButton({
  action,
  id,
  field,
  nextValue,
  label,
  activateLabel = "Activate",
  deactivateLabel = "Deactivate",
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  field: string;
  /** The value to set when the button is pressed ("true" | "false"). */
  nextValue: boolean;
  label: string;
  /** Button text when pressing will turn the flag ON (e.g. "Publish"). */
  activateLabel?: string;
  /** Button text when pressing will turn the flag OFF (e.g. "Unpublish"). */
  deactivateLabel?: string;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name={field} value={String(nextValue)} />
      <button
        type="submit"
        aria-label={label}
        title={label}
        className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
          nextValue
            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400"
            : "border-line bg-canvas text-muted hover:border-brand/50 hover:text-ink"
        }`}
      >
        {nextValue ? (
          <>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" /> {activateLabel}
          </>
        ) : (
          <>
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> {deactivateLabel}
          </>
        )}
      </button>
    </form>
  );
}

export function DeleteButton({
  action,
  id,
  label,
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  label: string;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <IconButton
        label={label}
        className="hover:border-red-500/50 hover:text-red-600 dark:hover:text-red-400"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </IconButton>
    </form>
  );
}
