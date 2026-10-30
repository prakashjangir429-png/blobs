"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  FilePenLine,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";

const pages = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/leads", label: "Lead management", icon: Users },
  { href: "/admin/content", label: "Content editor", icon: FilePenLine },
];

export default function AdminShell({
  children,
  email,
}: {
  children: React.ReactNode;
  email: string;
}) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const title = path.startsWith("/admin/content")
    ? "Content editor"
    : path.startsWith("/admin/leads")
      ? "Lead management"
      : "Dashboard";
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  async function logout() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok)
        throw new Error("Unable to sign out. Please try again.");
      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to sign out.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="min-h-svh bg-[#f7f8fc] font-[family-name:var(--font-outfit)] text-[#26334d]">
      {open && (
        <button
          onClick={() => setOpen(false)}
          aria-label="Close navigation overlay"
          className="fixed inset-0 z-40 bg-slate-900/25 backdrop-blur-[2px] lg:hidden"
        />
      )}
      <aside
        id="admin-sidebar"
        aria-label="Admin sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-[#e8edf4] bg-[#fcfcfe] px-4 py-3 transition-transform motion-reduce:transition-none lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-1 [&_a>span:last-child]:hidden">
          <BrandLogo admin />
          <button
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>
        <p className="mb-4 mt-4 px-4 text-xs font-semibold uppercase tracking-[1.8px] text-[#98a3b7]">
          Overview
        </p>
        <nav aria-label="Main navigation" className="space-y-2">
          {pages.map(({ href, label, icon: Icon }) => {
            const active = path === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-[15px] font-semibold transition-colors ${active ? "border-rose-200 bg-[#fff0f3] text-[#e11d48] before:absolute before:-left-px before:top-1/4 before:h-1/2 before:w-1 before:rounded-r-full before:bg-[#e11d48]" : "border-transparent text-[#687991] hover:bg-[#f0f3f9] hover:text-[#334155]"}`}
              >
                <span
                  className={`grid shrink-0 place-items-center rounded-xl ${active ? " text-[#e11d48] " : " text-[#7c8ba3]"}`}
                >
                  <Icon size={20} strokeWidth={1.8} />
                </span>
                {label}
                {active && <ChevronRight size={17} className="ml-auto" />}
              </Link>
            );
          })}
        </nav>
        <div className="mt-9 px-1">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-[1.8px] text-[#98a3b7]">
            Quick access
          </p>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-[#687991] hover:bg-[#f0f3f9]"
          >
            View website <ArrowUpRight size={17} />
          </a>
          <Link
            href="/admin/leads?status=new"
            onClick={() => setOpen(false)}
            className="mt-1 flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-[#687991] hover:bg-[#f0f3f9]"
          >
            New enquiries <ChevronRight size={17} />
          </Link>
        </div>
        <div className="mt-auto pt-8">
          <div className="rounded-2xl border border-[#e5e9f2] bg-white p-4 shadow-[0_5px_18px_#33415503]">
            <p className="text-sm font-semibold text-[#28354b]">Portal Admin</p>
            <p className="mt-1 truncate text-xs text-[#91a0b6]">{email}</p>
            <button
              disabled={busy}
              onClick={logout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#e8ecf4] bg-[#fafbfe] px-3 py-3 text-xs font-medium text-[#687991] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
            >
              <LogOut size={15} />
              {busy ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      </aside>
      <div className="min-w-0 lg:pl-[272px]">
        <header className="flex py-2 items-center justify-between gap-4 border-b border-[#e8edf4] bg-white/90 px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
              aria-controls="admin-sidebar"
              aria-expanded={open}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-50 lg:hidden"
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[1.6px] text-[#9ca6b8]">
                Digitonix
              </p>
              <p className=" text-base font-semibold text-[#29364e]">
                {title}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">

            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              aria-label="Open website"
              className="grid size-10 place-items-center rounded-xl border border-[#e7eaf2] text-[#728198] hover:bg-slate-50"
            >
              <ArrowUpRight size={17} />
            </a>
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fff0f4] text-sm font-semibold text-[#e11d48]">
              A
            </span>
          </div>
        </header>
        <div className="border-b border-[#e8edf4] bg-white px-5 sm:px-8">
          <nav
            aria-label="Workspace tabs"
            className="flex gap-5 overflow-x-auto whitespace-nowrap"
          >
            {pages.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={path === href ? "page" : undefined}
                className={`flex items-center gap-2 border-b-2 py-3 text-sm transition-colors ${path === href ? "border-[#e11d48] font-semibold text-[#e11d48]" : "border-transparent font-medium text-[#718096] hover:text-slate-800"}`}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </nav>
        </div>
        {error && (
          <p
            role="alert"
            className="mx-5 mt-5 rounded-xl bg-rose-50 p-4 text-xs text-rose-700"
          >
            {error}
          </p>
        )}
        <main className="mx-auto min-w-0 w-full max-w-[1500px] px-5 py-8 sm:px-8 lg:py-9">
          {children}
        </main>
        <footer className="flex flex-wrap justify-between gap-2 px-5 pb-6 pt-3 text-[10px] text-[#a6b0c0] sm:px-8">
          <span>Digitonix · Your opportunities, thoughtfully managed.</span>
          <span>Admin workspace</span>
        </footer>
      </div>
    </div>
  );
}
