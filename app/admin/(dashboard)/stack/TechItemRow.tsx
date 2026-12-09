"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import type { TechStackRow } from "@/lib/supabase/types";
import type { ActionResult } from "@/lib/admin/actions";
import {
  CheckboxRow,
  FormNotice,
  adminInputClasses,
} from "@/components/admin/ui";
import { DeleteButton, ToggleButton } from "@/components/admin/RowControls";

const initialState: ActionResult = {};

type Props = {
  mode?: "edit" | "create";
  item?: TechStackRow;
  nextSortOrder?: number;
  createAction?: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  deleteAction?: (formData: FormData) => Promise<void>;
  toggleAction?: (formData: FormData) => Promise<void>;
};

export function TechItemRow({
  mode = "edit",
  item,
  nextSortOrder = 1,
  createAction,
  deleteAction,
  toggleAction,
}: Props) {
  const isCreate = mode === "create";
  const [state, formAction] = useActionState(createAction ?? (async (): Promise<ActionResult> => ({})), initialState);

  if (isCreate) {
    return (
      <form action={formAction} className="space-y-4">
        <FormNotice error={state.error} message={state.message} />
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_120px]">
          <div>
            <label htmlFor="tech-name-new" className="mb-1.5 block text-sm font-semibold text-ink">
              Technology Name
            </label>
            <input
              id="tech-name-new"
              name="name"
              type="text"
              required
              placeholder="Python"
              className={adminInputClasses}
            />
          </div>
          <div>
            <label htmlFor="tech-category-new" className="mb-1.5 block text-sm font-semibold text-ink">
              Category / Role
            </label>
            <input
              id="tech-category-new"
              name="category"
              type="text"
              placeholder="AI & Automation"
              className={adminInputClasses}
            />
          </div>
          <div>
            <label htmlFor="tech-order-new" className="mb-1.5 block text-sm font-semibold text-ink">
              Order
            </label>
            <input
              id="tech-order-new"
              name="sort_order"
              type="number"
              min="0"
              defaultValue={nextSortOrder}
              className={adminInputClasses}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <CheckboxRow
            id="tech-visible-new"
            name="is_visible"
            label="Visible on site"
            defaultChecked
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#ea6a0c]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Add Technology
          </button>
        </div>
      </form>
    );
  }

  if (!item) return null;

  const visibilityLabel = item.is_visible ? `Hide ${item.name}` : `Show ${item.name}`;

  return (
    <div
      className={`flex flex-wrap items-center gap-3 rounded-xl border border-line px-4 py-3 ${
        item.is_visible ? "bg-canvas" : "bg-surface opacity-70"
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
        <p className="truncate text-xs text-muted">
          {item.category || "No category"} · Order {item.sort_order}
        </p>
      </div>
      <span
        className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
          item.is_visible
            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : "border-line bg-surface text-muted"
        }`}
      >
        {item.is_visible ? "Visible" : "Hidden"}
      </span>
      {toggleAction && (
        <ToggleButton
          action={toggleAction}
          id={item.id}
          field="is_visible"
          nextValue={!item.is_visible}
          label={visibilityLabel}
          activateLabel="Show"
          deactivateLabel="Hide"
        />
      )}
      {deleteAction && (
        <DeleteButton action={deleteAction} id={item.id} label={`Delete ${item.name}`} />
      )}
    </div>
  );
}

