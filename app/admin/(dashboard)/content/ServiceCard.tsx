"use client";

import { useActionState, useState } from "react";
import { Check, ChevronDown, Pencil, Plus } from "lucide-react";
import type { ServiceRow } from "@/lib/supabase/types";
import type { ActionResult } from "@/lib/admin/actions";
import {
  AdminField,
  CheckboxRow,
  FormNotice,
  adminInputClasses,
} from "@/components/admin/ui";
import { DeleteButton, ReorderButtons, ToggleButton } from "@/components/admin/RowControls";

const ICON_OPTIONS = [
  { value: "bot", label: "Bot (AI agents)" },
  { value: "code", label: "Code (web/SaaS)" },
  { value: "globe", label: "Globe (websites)" },
  { value: "database", label: "Database (data/cloud)" },
  { value: "cloud", label: "Cloud" },
  { value: "layers", label: "Layers" },
  { value: "sparkles", label: "Sparkles" },
  { value: "cpu", label: "CPU" },
  { value: "workflow", label: "Workflow (automation)" },
  { value: "smartphone", label: "Smartphone" },
  { value: "chart", label: "Chart (analytics)" },
  { value: "shield", label: "Shield" },
  { value: "layout-dashboard", label: "Dashboard (admin panels)" },
  { value: "shopping-cart", label: "Cart (e-commerce)" },
] as const;

const initialState: ActionResult = {};

type Props = {
  mode?: "edit" | "create";
  service?: ServiceRow;
  index?: number;
  ids?: string[];
  nextSortOrder?: number;
  createAction?: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  updateAction?: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  deleteAction?: (formData: FormData) => Promise<void>;
  toggleAction?: (formData: FormData) => Promise<void>;
  reorderAction?: (formData: FormData) => Promise<void>;
};

export function ServiceCard({
  mode = "edit",
  service,
  index = 0,
  ids = [],
  nextSortOrder = 1,
  createAction,
  updateAction,
  deleteAction,
  toggleAction,
  reorderAction,
}: Props) {
  const isCreate = mode === "create";
  const action = isCreate ? createAction : updateAction;
  const [state, formAction] = useActionState(action ?? (async (): Promise<ActionResult> => ({})), initialState);
  const [open, setOpen] = useState(isCreate);
  const uid = service?.id ?? "new";
  const title = service?.title ?? "New service";

  return (
    <div className="rounded-2xl border border-line bg-canvas shadow-card">
      <div className="flex flex-wrap items-center gap-3 px-5 py-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft font-mono text-xs font-bold text-brand">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{title}</p>
          <p className="truncate text-xs text-muted">
            {service?.span === "wide" ? "Wide card" : "Normal card"} ·{" "}
            {service?.is_active ? "Active on site" : "Hidden from site"}
          </p>
        </div>
        {!isCreate && reorderAction && (
          <ReorderButtons ids={ids} index={index} reorderAction={reorderAction} label="service" />
        )}
        {!isCreate && toggleAction && service && (
          <ToggleButton
            action={toggleAction}
            id={service.id}
            field="is_active"
            nextValue={!service.is_active}
            label={service.is_active ? `Hide ${title}` : `Show ${title}`}
          />
        )}
        {!isCreate && deleteAction && service && (
          <DeleteButton action={deleteAction} id={service.id} label={`Delete ${title}`} />
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-brand/50"
        >
          {isCreate ? (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add service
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
            {!isCreate && service && <input type="hidden" name="id" value={service.id} />}
            <input type="hidden" name="sort_order" value={isCreate ? nextSortOrder : service?.sort_order} />
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Title" htmlFor={`svc-title-${uid}`}>
                <input
                  id={`svc-title-${uid}`}
                  name="title"
                  type="text"
                  required
                  defaultValue={service?.title ?? ""}
                  placeholder="Business Website Development"
                  className={adminInputClasses}
                />
              </AdminField>
              <AdminField label="Icon" htmlFor={`svc-icon-${uid}`}>
                <select
                  id={`svc-icon-${uid}`}
                  name="icon"
                  defaultValue={service?.icon ?? "layers"}
                  className={`${adminInputClasses} select-chevron`}
                >
                  {ICON_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </AdminField>
            </div>
            <AdminField label="Description" htmlFor={`svc-desc-${uid}`}>
              <textarea
                id={`svc-desc-${uid}`}
                name="description"
                rows={3}
                defaultValue={service?.description ?? ""}
                className={`${adminInputClasses} resize-y`}
              />
            </AdminField>
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Card Width" htmlFor={`svc-span-${uid}`}>
                <select
                  id={`svc-span-${uid}`}
                  name="span"
                  defaultValue={service?.span ?? "normal"}
                  className={`${adminInputClasses} select-chevron`}
                >
                  <option value="normal">Normal (1 column)</option>
                  <option value="wide">Wide (2 columns)</option>
                </select>
              </AdminField>
              <AdminField label="Decorative Visual" htmlFor={`svc-visual-${uid}`}>
                <select
                  id={`svc-visual-${uid}`}
                  name="visual"
                  defaultValue={service?.visual ?? ""}
                  className={`${adminInputClasses} select-chevron`}
                >
                  <option value="">None</option>
                  <option value="agents">Agent flow strip</option>
                  <option value="infra">Infra nodes grid</option>
                </select>
              </AdminField>
            </div>
            <AdminField label="Offerings (comma separated)" htmlFor={`svc-tags-${uid}`} hint="Shown as the checklist under the service description and visual.">
              <input
                id={`svc-tags-${uid}`}
                name="tags"
                type="text"
                defaultValue={(service?.tags ?? []).join(", ")}
                placeholder="Corporate websites, landing pages, redesigns"
                className={adminInputClasses}
              />
            </AdminField>
            <CheckboxRow
              id={`svc-active-${uid}`}
              name="is_active"
              label="Active on the public site"
              hint="Uncheck to hide this card without deleting it."
              defaultChecked={service ? service.is_active : true}
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#ea6a0c]"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              {isCreate ? "Add Service" : "Save Service"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}


