"use client";

import { useEffect, useState } from "react";
import BlogSection from "./pages/blogs";

export default function LatestBlogs({ homepage = false }: { homepage?: boolean } = {}) {
  const [posts, setPosts] = useState<unknown[]>([]);
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [revision, refresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    fetch("https://g-backend-gamma.vercel.app/api/v1/blogs?sortBy=createdAt&sortOrder=desc&limit=10&status=published", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unavailable");
        const result = await response.json();
        if (!Array.isArray(result.data))
          throw new Error("Invalid articles response");
        setPosts(result.data);
        setLoaded(true);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setError(true);
      });
    return () => controller.abort();
  }, [revision]);
  if (error)
    return (
      <section className="border-t border-slate-100 px-5 py-12 text-center">
        <h2 className="text-xl font-semibold text-[#0f2a6b]">
          {homepage ? "Practical guides from Digitonix" : "Latest from Digitonix"}
        </h2>
        <p className="mt-3 text-sm text-slate-500">
          We couldn’t load the latest articles.
        </p>
        <button
          onClick={() => refresh((value) => value + 1)}
          className="mt-4 text-sm font-medium text-[#f36c43]"
        >
          Try again
        </button>
      </section>
    );
  if (loaded && !posts.length)
    return (
      <section className="border-t border-slate-100 bg-white px-5 py-12 text-center">
        <h2 className="text-2xl font-bold text-[#0f2a6b]">
          {homepage ? "Practical guides from Digitonix" : "Latest from Digitonix"}
        </h2>
        <p className="mt-3 text-sm text-slate-500">
          Our latest articles will appear here as soon as they are published.
        </p>
      </section>
    );
  if (!loaded)
    return (
      <section
        aria-label="Loading latest articles"
        aria-busy="true"
        className="bg-[#f8f9fc] px-5 py-14"
      >
        <div className="mx-auto max-w-7xl">
          <p role="status" className="mb-6 text-sm font-medium text-[#0f2a6b]">
            Loading latest articles…
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-slate-200 bg-white p-4 motion-safe:animate-pulse"
              >
                <div className="h-40 rounded-xl bg-slate-100" />
                <div className="mt-4 h-4 w-3/4 rounded bg-slate-100" />
                <div className="mt-3 h-3 w-full rounded bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  return <BlogSection blogPosts={posts} homepage={homepage} />;
}
