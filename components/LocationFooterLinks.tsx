"use client";

import Link from "next/link";
import defaults from "@/data/locations.json";
import { usePageContent } from "@/hooks/use-page-content";

export default function LocationFooterLinks() {
  const content = usePageContent("locations", defaults);
  
  if (!content.settings.footerEnabled) return null;
  
  const pages = content.pages.filter(
    (page) => page.enabled && page.showInFooter,
  );
  
  if (!pages.length) return null;

  // Flatten all valid links for the specific types into a single array
  // so we can map them into the exact layout shown in the image.
  const typesToShow = ["city", "state", "country"];
  const allLinks = pages.filter((page) => {
    const place = content.places.find((p) => p.slug === page.placeSlug);
    return place && typesToShow.includes(place.type);
  });

  if (!allLinks.length) return null;

  return (
    <section
      aria-label="Solutions by location"
      className="bg-[#0a1128] py-10" // Matched dark navy background
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Title */}
        <h3 className="mb-5 text-lg font-semibold text-white">
          {content.settings.footerTitle || "Popular Courses"}
        </h3>

        {/* Links Container */}
        <div className="flex flex-wrap items-center gap-y-4 text-sm">
          {allLinks.map((page, index) => (
            <div key={page.slug} className="flex items-center">
              <Link
                href={`/${page.slug}`}
                className="text-slate-200 transition hover:text-orange-400"
              >
                {page.title}
              </Link>
              
              {/* Separator Pipe - Only show if it's not the last item */}
              {index !== allLinks.length - 1 && (
                <span className="mx-4 text-slate-500">|</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}