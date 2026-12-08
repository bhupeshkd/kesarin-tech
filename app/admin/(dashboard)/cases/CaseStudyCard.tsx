"use client";

import { useActionState, useState } from "react";
import { Check, ChevronDown, Pencil, Plus } from "lucide-react";
import type { CaseStudyRow } from "@/lib/supabase/types";
import type { ActionResult } from "@/lib/admin/actions";
import {
  AdminField,
  CheckboxRow,
  FormNotice,
  adminInputClasses,
} from "@/components/admin/ui";
import { DeleteButton, ToggleButton } from "@/components/admin/RowControls";

const initialState: ActionResult = {};

type Props = {
  mode?: "edit" | "create";
  caseStudy?: CaseStudyRow;
  nextSortOrder?: number;
  createAction?: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  updateAction?: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  deleteAction?: (formData: FormData) => Promise<void>;
  toggleAction?: (formData: FormData) => Promise<void>;
};

export function CaseStudyCard({
  mode = "edit",
  caseStudy,
  nextSortOrder = 1,
  createAction,
  updateAction,
  deleteAction,
  toggleAction,
}: Props) {
  const isCreate = mode === "create";
  const action = isCreate ? createAction : updateAction;
  const [state, formAction] = useActionState(action ?? (async (): Promise<ActionResult> => ({})), initialState);
  const [open, setOpen] = useState(isCreate);
  const uid = caseStudy?.id ?? "new";
  const title = caseStudy?.title ?? "New build";

  return (
    <div className="rounded-2xl border border-line bg-canvas shadow-card">
      <div className="flex flex-wrap items-center gap-3 px-5 py-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{title}</p>
          <p className="truncate text-xs text-muted">
            {(caseStudy?.tags ?? []).join(" · ") || "No tags"}
            {" · "}
            {caseStudy?.is_published ? "Published" : "Unpublished"}
          </p>
        </div>
        {!isCreate && toggleAction && caseStudy && (
          <ToggleButton
            action={toggleAction}
            id={caseStudy.id}
            field="is_published"
            nextValue={!caseStudy.is_published}
            label={caseStudy.is_published ? `Unpublish ${title}` : `Publish ${title}`}
            activateLabel="Publish"
            deactivateLabel="Unpublish"
          />
        )}
        {!isCreate && deleteAction && caseStudy && (
          <DeleteButton action={deleteAction} id={caseStudy.id} label={`Delete ${title}`} />
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-brand/50"
        >
          {isCreate ? (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add build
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
            {!isCreate && caseStudy && <input type="hidden" name="id" value={caseStudy.id} />}
            <input type="hidden" name="sort_order" value={isCreate ? nextSortOrder : caseStudy?.sort_order} />
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Title" htmlFor={`case-title-${uid}`}>
                <input
                  id={`case-title-${uid}`}
                  name="title"
                  type="text"
                  required
                  defaultValue={caseStudy?.title ?? ""}
                  placeholder="AI Consultation & CRM Tracker"
                  className={adminInputClasses}
                />
              </AdminField>
              <AdminField label="Tags (comma separated)" htmlFor={`case-tags-${uid}`}>
                <input
                  id={`case-tags-${uid}`}
                  name="tags"
                  type="text"
                  defaultValue={(caseStudy?.tags ?? []).join(", ")}
                  placeholder="Next.js, Supabase, AI Coach"
                  className={adminInputClasses}
                />
              </AdminField>
            </div>
            <AdminField label="Problem" htmlFor={`case-problem-${uid}`} hint="What was broken or manual before the build?">
              <textarea
                id={`case-problem-${uid}`}
                name="problem"
                rows={3}
                defaultValue={caseStudy?.problem ?? ""}
                className={`${adminInputClasses} resize-y`}
              />
            </AdminField>
            <AdminField label="Architecture" htmlFor={`case-arch-${uid}`} hint="What you designed and built to solve it.">
              <textarea
                id={`case-arch-${uid}`}
                name="architecture"
                rows={3}
                defaultValue={caseStudy?.architecture ?? ""}
                className={`${adminInputClasses} resize-y`}
              />
            </AdminField>
            <AdminField label="Outcome" htmlFor={`case-outcome-${uid}`} hint="What this build demonstrates. Describe honestly — these are internal projects, not client results.">
              <textarea
                id={`case-outcome-${uid}`}
                name="outcome"
                rows={3}
                defaultValue={caseStudy?.outcome ?? ""}
                className={`${adminInputClasses} resize-y`}
              />
            </AdminField>
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Status label" htmlFor={`case-metric-${uid}`} hint="e.g. Prototype, Internal Project, Experiment, Concept">
                <input
                  id={`case-metric-${uid}`}
                  name="metric"
                  type="text"
                  defaultValue={caseStudy?.metric ?? ""}
                  className={adminInputClasses}
                />
              </AdminField>
              <AdminField label="Metric Label (optional)" htmlFor={`case-metric-label-${uid}`} hint="Leave blank for internal builds">
                <input
                  id={`case-metric-label-${uid}`}
                  name="metric_label"
                  type="text"
                  defaultValue={caseStudy?.metric_label ?? ""}
                  className={adminInputClasses}
                />
              </AdminField>
            </div>
            <AdminField
              label="Project Link (optional)"
              htmlFor={`case-project-url-${uid}`}
              hint="GitHub repo or live demo URL. Leave empty if there is no public link yet — never invent one."
            >
              <input
                id={`case-project-url-${uid}`}
                name="project_url"
                type="url"
                inputMode="url"
                placeholder="https://github.com/… or https://…"
                defaultValue={caseStudy?.project_url ?? ""}
                className={adminInputClasses}
              />
            </AdminField>
            <CheckboxRow
              id={`case-published-${uid}`}
              name="is_published"
              label="Published on the public site"
              hint="Uncheck to keep this build as a draft."
              defaultChecked={caseStudy ? caseStudy.is_published : true}
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#ea6a0c]"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              {isCreate ? "Add Build" : "Save Build"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}


