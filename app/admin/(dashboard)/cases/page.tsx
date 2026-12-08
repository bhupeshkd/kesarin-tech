import { createClient } from "@/lib/supabase/server";
import {
  createCaseStudy,
  deleteCaseStudy,
  toggleCaseStudy,
  updateCaseStudy,
} from "@/lib/admin/actions";
import type { CaseStudyRow } from "@/lib/supabase/types";
import { CaseStudyCard } from "./CaseStudyCard";
import { AdminCard, SectionTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function CasesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("case_studies")
    .select("*")
    .order("sort_order", { ascending: true });

  const cases = (data ?? []) as CaseStudyRow[];

  return (
    <div className="space-y-10">
      <SectionTitle
        title="What We're Building"
        description="Internal projects, prototypes and experiments shown on the homepage — clearly labelled, never presented as client work. Unpublished entries stay hidden."
      />

      <AdminCard
        title="All Builds"
        description={`${cases.filter((c) => c.is_published).length} published · ${cases.length} total`}
      >
        <div className="space-y-4">
          {cases.map((c) => (
            <CaseStudyCard
              key={c.id}
              caseStudy={c}
              updateAction={updateCaseStudy}
              deleteAction={deleteCaseStudy}
              toggleAction={toggleCaseStudy}
            />
          ))}
          {cases.length === 0 && (
            <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
              No builds yet — add your first internal project or prototype below.
            </p>
          )}
        </div>
      </AdminCard>

      <AdminCard
        title="Add a Build"
        description="Describe the problem being explored, what you're building, and what it demonstrates. Label it honestly (Prototype, Internal Project, Experiment…)."
      >
        <CaseStudyCard mode="create" createAction={createCaseStudy} nextSortOrder={cases.length + 1} />
      </AdminCard>
    </div>
  );
}
