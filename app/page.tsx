import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";
import { Building } from "@/components/sections/Building";
import { TechStack } from "@/components/sections/TechStack";
import { Process } from "@/components/sections/Process";
import { About } from "@/components/sections/About";
import { Expectations } from "@/components/sections/Expectations";
import { FAQ } from "@/components/sections/FAQ";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import AssistantEntry from "@/components/sections/AssistantEntry";
import ProjectModalEntry from "@/components/ProjectModalEntry";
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

  // Structured data: organisation + website + the five real services as one
  // @graph, so search engines can resolve the site, its publisher and its
  // offerings without guessing. Service nodes are built from the same
  // `services` data the page renders (verified copy, no invented claims).
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#organization`,
        name: "Kesarin Tech",
        url: SITE_URL,
        logo: `${SITE_URL}/brand/kesarin-logo-512.png`,
        email: settings.contactEmail,
        description: settings.subheadline,
        areaServed: "Worldwide",
        address: { "@type": "PostalAddress", addressCountry: "IN" },
        knowsAbout: ["Business website development", "Admin panel development", "E-commerce development", "Internal dashboards & business systems", "Business automation & AI solutions", "Next.js", "Python", "PostgreSQL", "Supabase"],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "Kesarin Tech",
        description: settings.subheadline,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en",
      },
      ...services.map((s) => ({
        "@type": "Service",
        "@id": `${SITE_URL}/#service-${s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
        name: s.title,
        description: s.description,
        url: `${SITE_URL}/#services`,
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: "Worldwide",
        serviceType: s.title,
      })),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(orgJsonLd) }}
      />
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Hero settings={settings} techItems={stack} />
        <Services services={services} />
        <Building cases={cases} />
        <TechStack items={stack} />
        <Process steps={steps} />
        <Expectations />
        <About />
        <FAQ />
        <Contact settings={settings} />
      </main>
      <Footer settings={settings} />
      <AssistantEntry contactEmail={settings.contactEmail} whatsappNumber={settings.whatsappNumber} />
      <ProjectModalEntry contactEmail={settings.contactEmail} />
    </>
  );
}
