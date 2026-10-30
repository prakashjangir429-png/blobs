import Link from "next/link";
import { packageAmount, type ServicePackage } from "@/lib/package-content";

export type PackageNavItem = Pick<
  ServicePackage,
  | "slug"
  | "title"
  | "price"
  | "priceOnRequest"
  | "priceLabel"
  | "billingLabel"
  | "menuDescription"
  | "menuInclusions"
>;

export default function PackageNavPanel({
  items,
  onClose,
}: {
  items: PackageNavItem[];
  onClose: () => void;
}) {
  return (
    <div className="mx-auto max-w-7xl bg-slate-100 px-5 my-2 rounded-2xl py-4 md:py-6">
      {/* Header */}
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D68C2D]">
            Choose your next step
          </p>
          <h2 className="mt-px text-2xl font-bold tracking-tight text-[#003B73]">
            Explore our packages
          </h2>
        </div>
        <Link
          href="/packages"
          onClick={onClose}
          className="group inline-flex items-center gap-2 rounded-full border border-[#003B73]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#003B73] transition-all hover:border-[#003B73] hover:bg-[#f0f4f8] hover:shadow-sm"
        >
          Compare all packages
          <span className="transition-transform group-hover:translate-x-1">→</span>
        </Link>
      </div>

      {/* Grid Container */}
      <div className="grid max-h-[min(75vh,700px)] items-stretch gap-5 overflow-y-auto overscroll-contain pb-4 md:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <section
            key={item.slug}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#003B73]/30 hover:shadow-[0_12px_30px_-8px_rgba(0,59,115,0.15)]"
          >
           

            <div className="flex flex-1 flex-col p-6">
              {/* Title & Price */}
              <div className="mb-1">
                <Link
                  href={`/packages/${item.slug}`}
                  onClick={onClose}
                  className="block text-lg font-bold leading-snug text-[#003B73] transition-colors group-hover:text-[#D68C2D]"
                >
                  {item.title}
                </Link>
                
                <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {item.priceLabel}
                  </span>
                  <p
                    className={`font-extrabold leading-tight tracking-tight text-[#003B73] ${
                      item.priceOnRequest ? "text-2xl" : "text-3xl"
                    }`}
                  >
                    {packageAmount(item)}
                  </p>
                  {item.billingLabel && (
                    <span className="text-sm font-medium text-slate-400">
                      / {item.billingLabel}
                    </span>
                  )}
                </div>
              </div>

              {/* Description */}
              <p className="mb-1 line-clamp-2 text-sm leading-relaxed text-slate-500">
                {item.menuDescription}
              </p>
            </div>

            {/* CTA Button */}
            <div className="px-6 pb-6 pt-0">
              <Link
                href={`/packages/${item.slug}`}
                onClick={onClose}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f0f4f8] px-4 py-3 text-sm font-semibold text-[#003B73] transition-all hover:bg-[#003B73] hover:text-white hover:shadow-md"
              >
                View full package
                <span aria-hidden="true" className="text-lg leading-none">
                  ↗
                </span>
              </Link>
            </div>
          </section>
        ))}
      </div>

      {!items.length && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-[#f8fafc] p-10 text-center">
          <p className="text-sm font-medium text-slate-500">
            Packages are currently being updated.
            <br />
            <span className="mt-1 inline-block text-[#003B73]">
              Please contact our team for a tailored scope.
            </span>
          </p>
        </div>
      )}
    </div>
  );
}