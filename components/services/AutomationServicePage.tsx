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

export default function AutomationServicePage({ service }: { service: Service }) {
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
  return (
    <main className="bg-white text-[#293759]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <header className="bg-[#eef4ff]">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24">
          <nav aria-label="Breadcrumb" className="mb-5 text-sm"><Link href="/services" className="underline">Services</Link> <span aria-hidden="true">/</span> {service.name}</nav>
          <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-[#0f2a6b] sm:text-6xl">{service.name} Services</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8">{service.lead}</p>
          <Link className="mt-8 inline-flex rounded-lg bg-[#0f2a6b] px-5 py-3 font-semibold text-white hover:bg-[#193d89] focus-visible:ring-2 focus-visible:ring-[#0f2a6b] focus-visible:ring-offset-2" href="/contact">Discuss your project</Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl space-y-14 px-5 py-14 sm:px-8">
        <section aria-labelledby="automation-details">
          <h2 id="automation-details" className="text-3xl font-bold text-[#0f2a6b]">What we can build</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {service.details.map(({ title, text }) => (
              <article key={title} className="rounded-xl border border-slate-200 p-6">
                <h3 className="text-xl font-semibold text-[#0f2a6b]">{title}</h3>
                <p className="mt-3 leading-7">{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section aria-labelledby="automation-process" className="rounded-xl bg-slate-50 p-6 sm:p-9">
          <h2 id="automation-process" className="text-3xl font-bold text-[#0f2a6b]">How we work</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-6 leading-7">
            {service.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
        </section>
        <section aria-labelledby="automation-faqs">
          <h2 id="automation-faqs" className="text-3xl font-bold text-[#0f2a6b]">Frequently asked questions</h2>
          <dl className="mt-6 space-y-5">
            {service.faqs.map(({ question, answer }) => (
              <div key={question} className="border-b border-slate-200 pb-5">
                <dt className="font-semibold text-[#0f2a6b]">{question}</dt>
                <dd className="mt-2 max-w-4xl leading-7">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="rounded-xl bg-[#eef4ff] p-6 sm:p-9" aria-labelledby="automation-contact">
          <h2 id="automation-contact" className="text-3xl font-bold text-[#0f2a6b]">Start with one example</h2>
          <p className="mt-3 max-w-3xl leading-7">{service.cta}</p>
          <Link href="/contact" className="mt-5 inline-block font-semibold text-[#0f2a6b] underline">Contact Digitonix</Link>
        </section>
      </div>
      <AutomationServiceLinks current={service.slug} />
    </main>
  );
}
