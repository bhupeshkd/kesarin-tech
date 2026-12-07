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
        title="Case Studies"
        description="Featured architectures on the homepage. Each case is framed by Problem, Architecture, and Outcome — unpublished cases stay hidden from the public site."
      />

      <AdminCard
        title="All Case Studies"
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
              No case studies yet — add your first featured architecture below.
            </p>
          )}
        </div>
      </AdminCard>

      <AdminCard
        title="Add a Case Study"
        description="Fill in the problem you solved, the architecture you built, and the measurable outcome."
      >
        <CaseStudyCard mode="create" createAction={createCaseStudy} nextSortOrder={cases.length + 1} />
      </AdminCard>
    </div>
  );
}
