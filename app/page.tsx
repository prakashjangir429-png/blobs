import Home from "@/components/pages/homepage";
import type { Metadata } from "next";
import homepageCopy from "@/data/homepage-copy.json";

const siteUrl = "https://www.digitonix.in/";
const { title: siteTitle, description: siteDescription } = homepageCopy.metadata;
const siteImage = new URL("log.png", siteUrl).href;

export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,
  alternates: { canonical: siteUrl },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    siteName: "Digitonix",
    locale: "en_IN",
    type: "website",
    images: [{ url: siteImage, alt: "Digitonix" }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [siteImage],
  },
  robots: { index: true, follow: true },
};

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": siteUrl + "#organization",
      name: "Digitonix",
      url: siteUrl,
      logo: siteImage,
      description: siteDescription,
      telephone: "+91-9887120429",
      areaServed: [
        { "@type": "City", name: "Jaipur" },
        { "@type": "Country", name: "India" },
      ],
    },
    {
      "@type": "WebSite",
      "@id": siteUrl + "#website",
      url: siteUrl,
      name: "Digitonix",
      publisher: { "@id": siteUrl + "#organization" },
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <Home />
    </>
  );
}
