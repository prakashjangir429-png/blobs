"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Phone, X } from "lucide-react";
import MobileMenuScene from "./MobileMenuScene";
import { contactPhone } from "@/lib/site-contact";

type MenuKey = "services" | "technologies" | "hireus" | "portfolio" | "packages";
type Group = {
  name: string;
  href?: string;
  description?: string;
  price?: string;
  highlights?: string[];
  subTabs: { name: string; href: string }[];
};
type NavLink = { href: string; label: string; menu?: MenuKey };
type Screen = { menu: MenuKey | null; group: number | null };
const menuNames = {
  services: "Services",
  technologies: "Technologies",
  hireus: "Hire Us",
  portfolio: "Portfolio",
  packages: "Packages",
};

export default function MobileNavigation({
  links,
  menus,
  pathname,
  onClose,
}: {
  links: NavLink[];
  menus: Record<MenuKey, Group[]>;
  pathname: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState<Screen>({ menu: null, group: null });
  const [direction, setDirection] = useState(1);
  const reduced = useReducedMotion();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const groups = screen.menu ? menus[screen.menu] : [];
  const group = screen.group === null ? null : groups[screen.group];
  const title =
    group?.name || (screen.menu ? menuNames[screen.menu] : "Explore Digitonix");
  const screenKey = `${screen.menu || "home"}-${screen.group ?? "groups"}`;
  const overview =
    group?.href || (screen.menu ? `/${screen.menu}` : "/contact");

  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element?.showModal();
    const desktop = window.matchMedia("(min-width: 1024px)");
    const resize = () => {
      if (desktop.matches) closeRef.current();
    };
    desktop.addEventListener("change", resize);
    return () => {
      element?.close();
      document.body.style.overflow = overflow;
      desktop.removeEventListener("change", resize);
      previousFocus?.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [screenKey]);
  function navigate(next: Screen, backwards = false) {
    setDirection(backwards ? -1 : 1);
    setScreen(next);
  }
  function back() {
    navigate(
      screen.group !== null
        ? { ...screen, group: null }
        : { menu: null, group: null },
      true,
    );
  }
  const row =
    "group flex w-full items-center justify-between gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-5 py-4 text-left transition hover:border-[#e9b65d]/35 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9b65d]";
  const arrow = (
    <span
      aria-hidden="true"
      className="text-lg font-light text-[#8f9db8] transition group-hover:translate-x-1 group-hover:text-[#efc47b]"
    >
      ↗
    </span>
  );
  return createPortal(
    <motion.dialog
      ref={dialog}
      id="mobile-site-menu"
      aria-labelledby="mobile-navigation-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      initial={{ opacity: 0, y: reduced ? 0 : 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: reduced ? 0 : 16 }}
      transition={{ duration: reduced ? 0 : 0.24 }}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-hidden border-0 bg-[#0b1223] p-0 text-white backdrop:bg-[#0b1223]"
    >
      <MobileMenuScene />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_95%_5%,#24467a55,transparent_48%),radial-gradient(ellipse_at_0%_100%,#a3762020,transparent_45%),linear-gradient(180deg,transparent,#0b1223_85%)]"
      />
      <div className="relative flex h-full flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
        <header className="flex shrink-0 items-center justify-between border-b border-white/[0.07] px-6 py-5">
          <Link
            href="/"
            onClick={onClose}
            aria-label="Digitonix home"
            className=""
          >
            <img
              src="/log.png"
              alt="Digitonix"
              className="h-12 w-[118px] object-contain"
            />
          </Link>
          <div className="flex items-center gap-4">
          
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="grid size-11 place-items-center rounded-full border border-white/15 bg-white/5 text-[#e0e7f4] transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#e9b65d]"
            >
              <X size={19} />
            </button>
          </div>
        </header>
        <div className="flex shrink-0 items-center gap-3 px-6 pt-5">
          {screen.menu ? (
            <button
              type="button"
              onClick={back}
              className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-[#b7c5df] focus-visible:outline-2 focus-visible:outline-[#e9b65d]"
            >
              <ArrowLeft size={14} />
              {screen.group !== null ? menuNames[screen.menu] : "Main menu"}
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[.18em] text-[#c8a96e]">
              <span className="size-1.5 rounded-full bg-[#edbd6b]" />
              Ideas into impact
            </span>
          )}
          <span className="ml-auto text-[10px] tabular-nums tracking-[.15em] text-[#657898]">
            {screen.group !== null ? "03" : screen.menu ? "02" : "01"} / 03
          </span>
        </div>
        <div
          ref={scroller}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-6 pb-8"
        >
          <AnimatePresence
            mode="wait"
            custom={direction}
            initial={false}
            onExitComplete={() => {
              scroller.current?.scrollTo(0, 0);
            }}
          >
            <motion.div
              key={screenKey}
              custom={direction}
              variants={{
                enter: (dir: number) => ({
                  x: reduced ? 0 : dir * 45,
                  opacity: 0,
                }),
                visible: { x: 0, opacity: 1 },
                leave: (dir: number) => ({
                  x: reduced ? 0 : dir * -30,
                  opacity: 0,
                }),
              }}
              initial="enter"
              animate="visible"
              exit="leave"
              transition={{ duration: reduced ? 0 : 0.2, ease: "easeOut" }}
              onAnimationComplete={() =>
                heading.current?.focus({ preventScroll: true })
              }
            >
              <h2 ref={heading} tabIndex={-1} id="mobile-navigation-title" className="mb-5 text-[26px] font-semibold leading-tight tracking-tight text-[#edf3ff] outline-none">{title}<span className="text-[#efc47b]">.</span></h2>
              {group?.price && <div className="mb-5 rounded-2xl border border-[#e9b65d]/20 bg-[#e9b65d]/[0.06] p-5"><p className="text-xl font-semibold text-[#efc47b]">{group.price}</p><p className="mt-3 text-xs leading-relaxed text-[#9db0d0]">{group.description}</p><ul className="mt-4 space-y-2">{group.highlights?.map((text,index)=><li key={index} className="text-[11px] leading-relaxed text-[#bacbea]">• {text}</li>)}</ul></div>}
            <nav
                aria-label={
                  group
                    ? `${group.name} links`
                    : screen.menu
                      ? `${menuNames[screen.menu]} categories`
                      : "Mobile main navigation"
                }
                className="space-y-2"
              >
                {!screen.menu
                  ? links.map((link, index) => (
                      <motion.div
                        key={link.href}
                        initial={reduced ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: reduced ? 0 : Math.min(index * 0.025, 0.2),
                          duration: 0.2,
                        }}
                      >
                        {link.menu ? (
                          <button
                            type="button"
                            onClick={() =>
                              navigate({ menu: link.menu!, group: null })
                            }
                            className={row}
                          >
                            <span className=" font-medium text-[#e0e8f8]">
                              {link.label}
                            </span>
                            <span className="flex items-center gap-3">
                              <span className="text-[9px] text-[#7488aa]">
                                {menus[link.menu].length} {link.menu === 'packages' ? 'packages' : 'categories'}
                              </span>
                              {arrow}
                            </span>
                          </button>
                        ) : (
                          <Link
                            href={link.href}
                            onClick={onClose}
                            aria-current={
                              pathname === link.href ? "page" : undefined
                            }
                            className={`${row} ${pathname === link.href ? "border-[#e9b65d]/30 bg-[#e9b65d]/[0.07]" : ""}`}
                          >
                            <span
                              className={`text-[17px] font-medium ${pathname === link.href ? "text-[#efc47b]" : "text-[#e0e8f8]"}`}
                            >
                              {link.label}
                            </span>
                            {arrow}
                          </Link>
                        )}
                      </motion.div>
                    ))
                  : group
                    ? group.subTabs.map((item, index) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={onClose}
                          aria-current={
                            pathname === item.href ? "page" : undefined
                          }
                          className={row}
                        >
                          <span className="flex items-center gap-4">
                            <span className="text-[9px] tabular-nums text-[#637697]">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className="text-sm font-medium text-[#e0e8f8]">
                              {item.name}
                            </span>
                          </span>
                          {arrow}
                        </Link>
                      ))
                    : groups.map((item, index) => (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() =>
                            navigate({ menu: screen.menu, group: index })
                          }
                          className={row}
                        >
                          <span>
                            <span className="block text-base font-medium text-[#e0e8f8]">
                              {item.name}
                            </span>
                            <span className="mt-1 block text-[10px] text-[#7589ab]">
                              {item.subTabs.length}{" "}
                              {screen.menu === "portfolio"
                                ? "projects"
                                : "options"}
                            </span>
                          </span>
                          {arrow}
                        </button>
                      ))}
              </nav>
              {screen.menu && (
                <Link
                  href={overview}
                  onClick={onClose}
                  className="mt-5 inline-flex rounded-lg py-2 text-xs font-semibold text-[#efc47b] underline decoration-[#efc47b]/30 underline-offset-4"
                >
                  View{" "}
                  {group
                    ? `${group.name} overview`
                    : `all ${menuNames[screen.menu].toLowerCase()}`}
                </Link>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <footer className="shrink-0 border-t border-white/[0.07] bg-[#0b1223]/95 px-6 py-4">
          <Link
            href="/contact"
            onClick={onClose}
            className="flex items-center justify-between rounded-3xl bg-[linear-gradient(110deg,#edc477,#dca550)] px-5 py-4 text-sm font-semibold text-[#1b2233] shadow-[0_5px_25px_#e9b65d12]"
          >
            Let’s talk about your project<span aria-hidden="true">↗</span>
          </Link>
    
        </footer>
      </div>
    </motion.dialog>,
    document.body,
  );
}
