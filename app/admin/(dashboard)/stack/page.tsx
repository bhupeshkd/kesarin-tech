import { createClient } from "@/lib/supabase/server";
import { createTechItem, deleteTechItem, toggleTechItem } from "@/lib/admin/actions";
import type { TechStackRow } from "@/lib/supabase/types";
import { TechItemRow } from "./TechItemRow";
import { AdminCard, SectionTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function StackPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("tech_stack")
    .select("*")
    .order("sort_order", { ascending: true });

  const items = (data ?? []) as TechStackRow[];
  const visibleCount = items.filter((t) => t.is_visible).length;

  return (
    <div className="space-y-8">
      <SectionTitle
        title="Tech Stack"
        description="Technology badges shown in the #stack section. Toggle visibility to show or hide a badge without deleting it."
      />

      <AdminCard
        title="Add a Technology"
        description="The badge appears at the end of the grid. Use the order field to place it earlier."
      >
        <TechItemRow mode="create" createAction={createTechItem} nextSortOrder={items.length + 1} />
      </AdminCard>

      <AdminCard
        title="All Technologies"
        description={`${visibleCount} visible · ${items.length} total`}
      >
        <div className="space-y-3">
          {items.map((t) => (
            <TechItemRow
              key={t.id}
              item={t}
              deleteAction={deleteTechItem}
              toggleAction={toggleTechItem}
            />
          ))}
          {items.length === 0 && (
            <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
              No technologies yet — add your first badge above.
            </p>
          )}
        </div>
      </AdminCard>
    </div>
  );
}
