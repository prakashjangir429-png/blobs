import ServiceDetailPage from "@/components/services/DetailPage";
import Link from "next/link";
import { automationServices, getAutomationService } from "@/data/automation-services";

type Service = NonNullable<ReturnType<typeof getAutomationService>>;
const base = "https://www.digitonix.in/services";

export function AutomationServiceLinks({ current }: { current?: string }) {
  return (
    <section aria-labelledby="automation-services-links" className="mx-auto my-14 max-w-6xl px-5 sm:px-8">
      <h2 id="automation-services-links" className="text-2xl font-bold text-[#0f2a6b]">
        {current ? "Related AI and automation services" : "AI and automation services"}
      </h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {automationServices.filter(({ slug }) => slug !== current).map((service) => (
          <li key={service.slug}>
            <Link className="block h-full rounded-xl border border-slate-200 bg-white p-5 font-semibold text-[#0f2a6b] transition hover:border-[#0f2a6b] hover:underline focus-visible:ring-2 focus-visible:ring-[#0f2a6b]" href={`/services/${service.slug}`}>
              {service.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AutomationServiceDetail({ service }: { service: Service }) {
  const url = `${base}/${service.slug}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Service", "@id": `${url}#service`, name: service.name, serviceType: service.name, description: service.description, url, provider: { "@type": "Organization", name: "Digitonix", url: "https://www.digitonix.in" } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.digitonix.in/" },
        { "@type": "ListItem", position: 2, name: "Services", item: base },
        { "@type": "ListItem", position: 3, name: service.name, item: url },
      ] },
      { "@type": "FAQPage", mainEntity: service.faqs.map(({ question, answer }) => ({
        "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer },
      })) },
    ],
  };
  const templateService = {
    name: service.name,
    breadcrumb: service.name,
    hero: { title: service.name, highlightedWord: "Services", description: service.lead },
    features: {
      tag: "Services",
      title: "What we can",
      highlightedWord: "build",
      features: service.details.map(({ title, text }, index) => ({
        title,
        description: text,
        icon: ["Layers", "Workflow", "ListChecks"][index] ?? "CheckCircle2",
      })),
    },
    process: {
      title: "How we",
      highlightedWord: "work",
      steps: service.steps.map((description, index) => ({
        step: String(index + 1).padStart(2, "0"),
        title: ["Discovery", "Prototype", "Rollout"][index] ?? `Step ${index + 1}`,
        description,
      })),
    },
    faq: { faqs: service.faqs, keepAnswersInMarkup: true },
    relatedServices: {
      services: automationServices.filter(({ slug }) => slug !== service.slug).map(({ slug, name }) => ({
        slug,
        title: name,
        icon: "Workflow",
      })),
    },
    cta: { title: "Start with one example", description: service.cta },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <ServiceDetailPage service={templateService} />
    </>
  );
}
