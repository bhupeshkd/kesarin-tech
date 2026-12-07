"use client";

import { useActionState, useState } from "react";
import { Check, ChevronDown, Pencil, Plus } from "lucide-react";
import type { ProcessStepRow } from "@/lib/supabase/types";
import type { ActionResult } from "@/lib/admin/actions";
import { AdminField, FormNotice, adminInputClasses } from "@/components/admin/ui";
import { DeleteButton, ReorderButtons } from "@/components/admin/RowControls";

const initialState: ActionResult = {};

type Props = {
  mode?: "edit" | "create";
  step?: ProcessStepRow;
  index?: number;
  ids?: string[];
  nextSortOrder?: number;
  createAction?: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  updateAction?: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  deleteAction?: (formData: FormData) => Promise<void>;
  reorderAction?: (formData: FormData) => Promise<void>;
};

export function ProcessStepCard({
  mode = "edit",
  step,
  index = 0,
  ids = [],
  nextSortOrder = 1,
  createAction,
  updateAction,
  deleteAction,
  reorderAction,
}: Props) {
  const isCreate = mode === "create";
  const action = isCreate ? createAction : updateAction;
  const [state, formAction] = useActionState(action ?? (async (): Promise<ActionResult> => ({})), initialState);
  const [open, setOpen] = useState(isCreate);
  const uid = step?.id ?? "new";
  const title = step?.title ?? "New step";

  return (
    <div className="rounded-2xl border border-line bg-canvas shadow-card">
      <div className="flex flex-wrap items-center gap-3 px-5 py-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft font-mono text-xs font-bold text-accent">
          {String(step?.step_number ?? index + 1).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{title}</p>
          <p className="truncate text-xs text-muted">{step?.description ?? "New timeline step"}</p>
        </div>
        {!isCreate && reorderAction && (
          <ReorderButtons ids={ids} index={index} reorderAction={reorderAction} label="step" />
        )}
        {!isCreate && deleteAction && step && (
          <DeleteButton action={deleteAction} id={step.id} label={`Delete ${title}`} />
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-brand/50"
        >
          {isCreate ? (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add step
            </>
          ) : (
            <>
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      {open && (
        <form action={formAction} className="border-t border-line px-5 py-5">
          <div className="space-y-4">
            <FormNotice error={state.error} message={state.message} />
            {!isCreate && step && <input type="hidden" name="id" value={step.id} />}
            <input type="hidden" name="sort_order" value={isCreate ? nextSortOrder : step?.sort_order} />
            <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
              <AdminField label="Step Number" htmlFor={`proc-num-${uid}`}>
                <input
                  id={`proc-num-${uid}`}
                  name="step_number"
                  type="number"
                  min="1"
                  defaultValue={step?.step_number ?? nextSortOrder}
                  className={adminInputClasses}
                />
              </AdminField>
              <AdminField label="Title" htmlFor={`proc-title-${uid}`}>
                <input
                  id={`proc-title-${uid}`}
                  name="title"
                  type="text"
                  required
                  defaultValue={step?.title ?? ""}
                  placeholder="Discover & Audit"
                  className={adminInputClasses}
                />
              </AdminField>
            </div>
            <AdminField label="Description" htmlFor={`proc-desc-${uid}`}>
              <textarea
                id={`proc-desc-${uid}`}
                name="description"
                rows={3}
                defaultValue={step?.description ?? ""}
                className={`${adminInputClasses} resize-y`}
              />
            </AdminField>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#ea6a0c]"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              {isCreate ? "Add Step" : "Save Step"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

