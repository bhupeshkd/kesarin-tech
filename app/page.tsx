import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";
import { Building } from "@/components/sections/Building";
import { TechStack } from "@/components/sections/TechStack";
import { Process } from "@/components/sections/Process";
import { About } from "@/components/sections/About";
import { Approach } from "@/components/sections/Approach";
import { Expectations } from "@/components/sections/Expectations";
import { Philosophy } from "@/components/sections/Philosophy";
import { FAQ } from "@/components/sections/FAQ";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import AssistantWidget from "@/components/sections/AssistantWidget";
import { ProjectModal } from "@/components/ProjectModal";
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
    logo: `${SITE_URL}/brand/kesarin-logo-512.png`,
    email: settings.contactEmail,
    description: settings.subheadline,
    areaServed: "Worldwide",
    address: { "@type": "PostalAddress", addressCountry: "IN" },
    knowsAbout: ["Custom software development", "AI & workflow automation", "Web applications", "Business integrations", "Next.js", "Python", "PostgreSQL", "Supabase"],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(orgJsonLd) }}
      />
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Hero settings={settings} />
        <Services services={services} />
        <Building cases={cases} />
        <Approach />
        <TechStack items={stack} />
        <Process steps={steps} />
        <Expectations />
        <About />
        <Philosophy />
        <FAQ />
        <Contact settings={settings} />
      </main>
      <Footer settings={settings} />
      <AssistantWidget contactEmail={settings.contactEmail} whatsappNumber={settings.whatsappNumber} />
      <ProjectModal contactEmail={settings.contactEmail} />
    </>
  );
}
