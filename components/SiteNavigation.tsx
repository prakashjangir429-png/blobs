"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { AnimatePresence } from "framer-motion";
const MobileNavigation = dynamic(() => import("./MobileNavigation"), { ssr: false });
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRightIcon, Menu, Phone, X } from "lucide-react";
import {
  serviceTabs,
  technologyTabs,
  portfolioNavigation,
} from "@/data/navigation";
import OriginalNavStyles from "./OriginalNavStyles";
import { usePageContent } from "@/hooks/use-page-content";
import { hireRoles } from "@/data/hire-navigation";
import { contactPhone } from "@/lib/site-contact";
import { packageNavigation } from "@/data/package-navigation";
import { packageAmount } from "@/lib/package-content";
import PackageNavPanel from "./packages/PackageNavPanel";

type Item = { name: string; href: string };
type Group = { name: string; href?: string; subTabs: Item[]; description?: string; price?: string; highlights?: string[] };
type MenuKey = "services" | "technologies" | "hireus" | "portfolio" | "packages";
const names: Record<MenuKey, string> = {
  services: "Services",
  technologies: "Technologies",
  hireus: "Hire Us",
  portfolio: "Portfolio",
  packages: "Packages",
};
const hireGroups: Group[] = [
  {
    name: "All specialists",
    href: "/hireus",
    subTabs: hireRoles.map((role) => ({
      name: role.label,
      href: `/hireus/${role.slug}`,
    })),
  },
  ...Array.from(new Set(hireRoles.map((role) => role.group))).map((group) => ({
    name: group,
    href: "/hireus",
    subTabs: hireRoles
      .filter((role) => role.group === group)
      .map((role) => ({ name: role.label, href: `/hireus/${role.slug}` })),
  })),
];
const categoryNames: Record<string, string> = {
  fintech: "FinTech",
  healthcare: "Healthcare",
  ecommerce: "E-Commerce",
  education: "Education",
  enterprise: "Enterprise",
};
const portfolioGroups: Group[] = [
  {
    name: "All projects",
    href: "/portfolio",
    subTabs: portfolioNavigation.map((project) => ({
      name: project.title,
      href: `/portfolio/${project.slug}`,
    })),
  },
  ...Array.from(
    new Set(portfolioNavigation.map((project) => project.category)),
  ).map((category) => ({
    name: categoryNames[category] || category,
    href: "/portfolio",
    subTabs: portfolioNavigation
      .filter((project) => project.category === category)
      .map((project) => ({
        name: project.title,
        href: `/portfolio/${project.slug}`,
      })),
  })),
];
const menus: Record<MenuKey, Group[]> = {
  services: serviceTabs,
  technologies: technologyTabs,
  hireus: hireGroups,
  portfolio: portfolioGroups,
  packages: packageNavigation.map(item=>({name:item.title,href:`/packages/${item.slug}`,subTabs:[{name:'View full package',href:`/packages/${item.slug}`}]})),
};
const links: { href: string; label: string; menu?: MenuKey }[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services", menu: "services" },
  { href: "/technologies", label: "Technologies", menu: "technologies" },
  { href: "/hireus", label: "Hire Us", menu: "hireus" },
  { href: "/packages", label: "Packages", menu: "packages" },
  { href: "/portfolio", label: "Portfolio", menu: "portfolio" },
  { href: "/blog", label: "Blog" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
];

export function Navigation() {
  const pathname = usePathname();
  const [active, setActive] = useState<MenuKey | null>(null);
  const [category, setCategory] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 5);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  const container = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liveHire = usePageContent("hireus", {
    developers: hireRoles.map((role) => ({
      slug: role.slug as string,
      technology: role.label,
      category: role.group as string,
    })),
  });
  const liveRoles = liveHire.developers.map((dev) => ({
    name:
      hireRoles.find((role) => role.slug === dev.slug)?.label ||
      `${dev.technology} Specialist`,
    href: `/hireus/${dev.slug}`,
    group:
      hireRoles.find((role) => role.slug === dev.slug)?.group ||
      dev.category ||
      "Specialists",
  }));
  const liveHireGroups: Group[] = [
    { name: "All specialists", href: "/hireus", subTabs: liveRoles },
    ...Array.from(new Set(liveRoles.map((role) => role.group))).map(
      (group) => ({
        name: group,
        href: "/hireus",
        subTabs: liveRoles.filter((role) => role.group === group),
      }),
    ),
  ];
  const livePortfolio = usePageContent('portfolio', {
    categories: Object.entries(categoryNames).map(([id,label])=>({id,label})),
    projects: portfolioNavigation.map(project=>({...project, enabled:true, showInMenu:true})),
  });
  const portfolioItems=livePortfolio.projects.filter(project=>project.enabled&&project.showInMenu);
  const livePortfolioGroups: Group[]=[{name:'All projects',href:'/portfolio',subTabs:portfolioItems.map(project=>({name:project.title,href:`/portfolio/${project.slug}`}))},...Array.from(new Set(portfolioItems.map(project=>project.category))).map(category=>({name:livePortfolio.categories.find(item=>item.id===category)?.label||category,href:'/portfolio',subTabs:portfolioItems.filter(project=>project.category===category).map(project=>({name:project.title,href:`/portfolio/${project.slug}`}))}))];
  const livePackages=usePageContent('packages',{packages:packageNavigation});
  const packageItems=livePackages.packages.filter(item=>item.enabled&&item.showInMenu);
  const livePackageGroups:Group[]=packageItems.map(item=>({name:item.title,href:`/packages/${item.slug}`,description:item.menuDescription,price:`${item.priceLabel} ${packageAmount(item)}${item.billingLabel?' '+item.billingLabel:''}`,highlights:item.menuInclusions,subTabs:[{name:'Full package details',href:`/packages/${item.slug}`},{name:'What’s included',href:`/packages/${item.slug}#package-inclusions`},{name:'How it works',href:`/packages/${item.slug}#package-process`},{name:'Outside the starter scope',href:`/packages/${item.slug}#package-exclusions`},{name:'Package FAQs',href:`/packages/${item.slug}#package-faq`},{name:'Enquire about this package',href:`/packages/${item.slug}#package-enquiry`}]}));
  const groups = active
    ? active === "hireus"
      ? liveHireGroups
      : active === "portfolio" ? livePortfolioGroups : active === "packages" ? livePackageGroups : menus[active]
    : [];
  const selected = groups[category] || groups[0];
  function close() {
    setActive(null);
    setMobile(false);
  }
  function open(key: MenuKey) {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    if (key !== active) setCategory(0);
    setActive(key);
  }
  function leave() {
    closeTimer.current = setTimeout(() => setActive(null), 170);
  }
  useEffect(() => {
    close();
  }, [pathname]);
  useEffect(() => {
    function outside(event: PointerEvent) {
      if (!mobile && !container.current?.contains(event.target as Node)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        const trigger = container.current?.querySelector<HTMLButtonElement>(
          `button[data-dropdown="${active}"]`,
        );
        close();
        trigger?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [active, mobile]);
  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  function categoryKey(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let next = index;
    if (event.key === "ArrowDown") next = (index + 1) % groups.length;
    else if (event.key === "ArrowUp")
      next = (index - 1 + groups.length) % groups.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = groups.length - 1;
    else if (event.key === "ArrowRight") {
      event.preventDefault();
      container.current
        ?.querySelector<HTMLAnchorElement>("#mega-menu-content a")
        ?.focus();
      return;
    } else return;
    event.preventDefault();
    setCategory(next);
    event.currentTarget.parentElement
      ?.querySelectorAll<HTMLButtonElement>("button")
      [next]?.focus();
  }
  return (
    <>
      <OriginalNavStyles />
      {active && !mobile && (
        <button
          aria-label="Close navigation backdrop"
          onClick={close}
          className="fixed inset-0 z-40 bg-slate-950/40"
        />
      )}
      <nav
        ref={container}
        aria-label="Website navigation"
        onMouseLeave={leave}
        onMouseEnter={() => {
          if (closeTimer.current) clearTimeout(closeTimer.current);
        }}
        className={`fixed top-0 z-50 w-full transition-all duration-500 ${scrolled || active || mobile ? "nav-glass py-2" : "bg-transparent py-3"}`}
      >
        <div className="mx-auto max-w-7xl px-3">
          <div className="flex h-[60px] items-center justify-between">
            <Link
              href="/"
              aria-label="Digitonix home"
              onClick={close}
              className="flex items-center gap-2.5"
            >
              <Image
                src="/log.png"
                  style={{ height: "auto" }}
                alt="Company Logo"
                width={140}
                height={54}
                priority
                className="object-contain"
              />
            </Link>
            <div className="hidden items-center gap-0.5 lg:flex">
              {links.filter(link=>link.href!=="/about").map((link) => {
                const current =
                  pathname === link.href ||
                  (link.href !== "/" && pathname.startsWith(`${link.href}/`));
                const cls = `nav-link ${current || active === link.menu ? "active" : ""}`;
                return (
                  <div
                    key={link.href}
                    className="relative"
                    onMouseEnter={() =>
                      link.menu ? open(link.menu) : setActive(null)
                    }
                  >
                    {link.menu ? (
                      <button
                        data-dropdown={link.menu}
                        aria-expanded={active === link.menu}
                        aria-controls="website-mega-menu"
                        onClick={() =>
                          active === link.menu
                            ? setActive(null)
                            : open(link.menu!)
                        }
                        onKeyDown={(event) => {
                          if (event.key === "ArrowDown") {
                            event.preventDefault();
                            open(link.menu!);
                          }
                        }}
                        className={cls}
                      >
                        {link.label}
                        <ChevronDown
                          className={`h-3 w-3 transition-transform duration-200 ${active === link.menu ? "rotate-180" : ""}`}
                        />
                      </button>
                    ) : (
                      <Link
                        href={link.href}
                        onClick={close}
                        aria-current={current ? "page" : undefined}
                        className={cls}
                      >
                        {link.label}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:block">
                <Link href="/contact" onClick={close} className="cta-btn">
                  <Phone className="h-3.5 w-3.5" />
                  <span>Connect Us</span>
                </Link>
              </div>
              <a href={`tel:${contactPhone}`} aria-label="Call Digitonix on +91 9887120429" className="flex h-10 items-center gap-2 rounded-full bg-[#12834b] px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0e6d3e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12834b] lg:hidden"><Phone size={15} /><span className="hidden min-[360px]:inline">Call us</span></a>
              <button
                onClick={() => {
                  setMobile((value) => !value);
                  setActive(null);
                }}
                aria-expanded={mobile}
                aria-controls="mobile-site-menu"
                aria-haspopup="dialog"
                aria-label={mobile ? "Close menu" : "Open menu"}
                className={`rounded-xl p-2 transition-colors lg:hidden ${scrolled ? "bg-[#1a3fa0]/8 text-[#1a3fa0]" : "bg-[#524d4d]/12 text-black"}`}
              >
                {mobile ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
        {active && (selected || active === "packages") && (
          <div
            id="website-mega-menu"
            aria-label={`${names[active]} menu`}
            className="absolute inset-x-0 top-full hidden border-t border-slate-100 bg-white shadow-[0_18px_35px_#0f172a0d] lg:block"
          >
            {active === "packages" ? <PackageNavPanel items={packageItems} onClose={close}/> : <div className="mx-auto grid max-h-[min(72vh,600px)] max-w-7xl grid-cols-[270px_minmax(0,1fr)] overflow-hidden px-4">
              <div
                role="tablist"
                aria-label={`${names[active]} categories`}
                aria-orientation="vertical"
                className="my-3 overflow-y-auto rounded-[24px] bg-[linear-gradient(155deg,#eef2fc_0%,#f3f5fc_55%,#fdf5e8_100%)] p-3"
              >
                {groups.map((group, index) => (
                  <button
                    key={group.name}
                    id={`mega-category-${index}`}
                    role="tab"
                    aria-selected={category === index}
                    aria-controls="mega-menu-content"
                    onMouseEnter={() => setCategory(index)}
                    onFocus={() => setCategory(index)}
                    onClick={() => setCategory(index)}
                    onKeyDown={(event) => categoryKey(event, index)}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 my-1 text-left text-sm font-semibold transition-all duration-200 ${category === index ? "bg-white font-bold text-[#1a3fa0] shadow-[0_4px_16px_#0f2a6b0c] ring-1 ring-[#dce5f5] [&>span]:decoration-[#e8a020] [&>span]:decoration-2 [&>span]:underline [&>span]:underline-offset-[6px]" : "font-semibold text-[#30476e] hover:bg-white/70 hover:text-[#1a3fa0] hover:[&>span]:underline hover:[&>span]:decoration-[#e8a020] hover:[&>span]:decoration-2 hover:[&>span]:underline-offset-[6px]"}`}
                  >
                    <span className="flex-1">{group.name}</span> <ChevronRightIcon className="h-5 w-5"/>
                  </button>
                ))}
              </div>
              <div
                role="tabpanel"
                id="mega-menu-content"
                aria-labelledby={`mega-category-${category}`}
                className="my-3 ml-4 overflow-y-auto rounded-[24px] bg-[linear-gradient(125deg,#edf3ff_0%,#f6f8ff_55%,#fff4df_100%)] p-6"
              >
                <div className="mb-4 flex items-center justify-between gap-4">
                  <h2 className="text-xl font-semibold tracking-[-0.4px] text-[#172a43]">
                    {active === "hireus" && category === 0
                      ? "Hire dedicated specialists"
                      : active === "portfolio" && category === 0
                        ? "Explore our work"
                        : selected.name}
                  </h2>
                  <Link
                    href={selected.href || `/${active}`}
                    onClick={close}
                    className="flex shrink-0 items-center gap-2 text-sm font-medium text-[#ff7047]"
                  >
                    View overview
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {selected.subTabs.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={close}
                      className="group flex items-center gap-4 rounded-[19px] border border-white bg-white/85 px-4 py-3 text-sm font-semibold text-[#24344d] shadow-[0_3px_12px_#0f2a6b04] transition hover:-translate-y-0.5 hover:border-[#e7c68b] hover:bg-white hover:text-[#b77e20]"
                    >
                      <span className="flex-1">{item.name}</span>
                    </Link>
                  ))}
                </div>
                <p className="mt-7 flex items-center gap-2 text-xs text-slate-400">
                  Need help choosing?{" "}
                  <Link
                    href="/contact"
                    onClick={close}
                    className="text-[#f36c43]"
                  >
                    Talk to our team
                  </Link>
                </p>
              </div>
            </div>}
          </div>
        )}
      </nav>
      <AnimatePresence>{mobile && <MobileNavigation key="mobile-navigation" links={links} menus={{ ...menus, hireus: liveHireGroups, portfolio: livePortfolioGroups, packages: livePackageGroups }} pathname={pathname} onClose={close} />}</AnimatePresence>
    </>
  );
}
