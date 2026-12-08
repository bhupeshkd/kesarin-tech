import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";
import { Process } from "@/components/sections/Process";
import { CaseStudies } from "@/components/sections/CaseStudies";
import { TechStack } from "@/components/sections/TechStack";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import AssistantWidget from "@/components/sections/AssistantWidget";
import { TrustBar } from "@/components/sections/TrustBar";
import { FAQ } from "@/components/sections/FAQ";
import { CtaBand } from "@/components/sections/CtaBand";
import { SITE_URL } from "@/lib/seo";
import { toJsonLd } from "@/lib/json-ld";
import {
  getCaseStudies,
  getProcessSteps,
  getServices,
  getSiteSettings,
  getTechStack,
} from "@/lib/site-data";

// Homepage is rendered on the server and revalidated on demand by the admin
// dashboard (revalidatePath("/")) after every edit. The 60s window is a
// safety net so content also refreshes if a revalidation is ever missed.
//
// NOTE: Next.js statically extracts segment configs, so `revalidate` must be
// a plain literal — conditional expressions (e.g. based on process.env) are
// rejected at build time ("Invalid segment configuration export detected").
// `output: "export"` (used for GitHub Pages) prerenders this route fully
// statically and ignores the revalidation window, so the literal below is
// correct for both the server (ISR) and Pages (static export) builds.
export const revalidate = 60;

export default async function Home() {
  const [settings, services, steps, cases, stack] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getProcessSteps(),
    getCaseStudies(),
    getTechStack(),
  ]);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Kesarin Tech",
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.svg`,
    email: settings.contactEmail,
    description: settings.subheadline,
    areaServed: "Worldwide",
    address: { "@type": "PostalAddress", addressCountry: "IN" },
    knowsAbout: ["AI agents", "Workflow automation", "CRM automation", "GoHighLevel", "Next.js", "FastAPI", "Django", "Supabase", "PostgreSQL"],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(orgJsonLd) }}
      />
      <Navbar />
      <Hero settings={settings} />
      <TrustBar stack={stack} />
      <Services services={services} />
      <Process steps={steps} />
      <CaseStudies cases={cases} />
      <TechStack items={stack} />
      <About />
      <FAQ />
      <CtaBand />
      <Contact settings={settings} />
      <Footer settings={settings} />
      <AssistantWidget />
    </>
  );
}
