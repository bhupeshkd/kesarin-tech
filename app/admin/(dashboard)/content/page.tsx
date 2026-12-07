import { createClient } from "@/lib/supabase/server";
import {
  createProcessStep,
  createService,
  deleteProcessStep,
  deleteService,
  reorderProcessSteps,
  reorderServices,
  toggleService,
  updateProcessStep,
  updateService,
} from "@/lib/admin/actions";
import type { ProcessStepRow, ServiceRow } from "@/lib/supabase/types";
import { ServiceCard } from "./ServiceCard";
import { ProcessStepCard } from "./ProcessStepCard";
import { SectionTitle } from "@/components/admin/ui";
import { AdminCard } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function ContentPage() {
  const supabase = await createClient();
  const [servicesRes, stepsRes] = await Promise.all([
    supabase.from("services").select("*").order("sort_order", { ascending: true }),
    supabase.from("process_steps").select("*").order("sort_order", { ascending: true }),
  ]);

  const services = (servicesRes.data ?? []) as ServiceRow[];
  const steps = (stepsRes.data ?? []) as ProcessStepRow[];
  const serviceIds = services.map((s) => s.id);
  const stepIds = steps.map((s) => s.id);

  return (
    <div className="space-y-10">
      <SectionTitle
        title="Services & Process"
        description="Manage the bento service cards and the 4-step delivery timeline shown on the homepage. Use the arrows to reorder, toggle visibility, or expand a card to edit."
      />

      <AdminCard
        title="Services"
        description="Bento cards from the #services section. “Wide” cards span two columns in the grid."
      >
        <div className="space-y-4">
          {services.map((s, i) => (
            <ServiceCard
              key={s.id}
              service={s}
              index={i}
              ids={serviceIds}
              updateAction={updateService}
              deleteAction={deleteService}
              toggleAction={toggleService}
              reorderAction={reorderServices}
            />
          ))}
          {services.length === 0 && (
            <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
              No services yet — add your first card below.
            </p>
          )}
        </div>
      </AdminCard>

      <AdminCard
        title="Add a Service"
        description="New cards appear at the end of the grid until you reorder them."
      >
        <ServiceCard
          mode="create"
          createAction={createService}
          nextSortOrder={services.length + 1}
        />
      </AdminCard>

      <AdminCard
        title="Delivery Process Steps"
        description="The numbered timeline in the #process section. Step numbers follow the order."
      >
        <div className="space-y-4">
          {steps.map((s, i) => (
            <ProcessStepCard
              key={s.id}
              step={s}
              index={i}
              ids={stepIds}
              updateAction={updateProcessStep}
              deleteAction={deleteProcessStep}
              reorderAction={reorderProcessSteps}
            />
          ))}
          {steps.length === 0 && (
            <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
              No process steps yet — add your first step below.
            </p>
          )}
        </div>
      </AdminCard>

      <AdminCard
        title="Add a Process Step"
        description="Steps are displayed in order with STEP 01, 02, 03… labels."
      >
        <ProcessStepCard mode="create" createAction={createProcessStep} nextSortOrder={steps.length + 1} />
      </AdminCard>
    </div>
  );
}
