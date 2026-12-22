"use client";

import { useEffect, useState } from "react";

interface Astronomy {
  title: string;
  date: string;
  description: string;
  image?: string;
  mediaType: string;
}

export default function AstronomyPage() {
  const [data, setData] = useState<Astronomy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAstronomy() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/astronomy", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to load astronomy data");
      }

      const result = await response.json();

      setData(result);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unexpected error"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAstronomy();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-cyan-400">
              NASA APOD
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Astronomy Picture of the Day
            </h1>
          </div>

          <button
            onClick={loadAstronomy}
            disabled={loading}
            className="rounded-xl bg-cyan-600 px-6 py-3
                       font-semibold hover:bg-cyan-500
                       disabled:opacity-50"
          >
            Refresh
          </button>
        </header>

        {loading ? (
          <div className="animate-pulse space-y-5">
            <div className="h-96 rounded-2xl bg-slate-800" />

            <div className="h-8 w-2/3 rounded bg-slate-800" />

            <div className="h-4 rounded bg-slate-800" />

            <div className="h-4 rounded bg-slate-800" />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/30
                          bg-red-500/10 p-6 text-red-400">
            {error}
          </div>
        ) : data ? (
          <article className="overflow-hidden rounded-3xl
                              border border-slate-800 bg-slate-900">

            {data.mediaType === "image" && data.image ? (
              <img
                src={data.image}
                alt={data.title}
                className="max-h-[600px] w-full object-cover"
              />
            ) : data.image ? (
              <div className="p-10 text-center">
                <a
                  href={data.image}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 underline"
                >
                  View NASA Media
                </a>
              </div>
            ) : null}

            <div className="space-y-5 p-8">
              <span className="rounded-full bg-cyan-500/10
                               px-4 py-2 text-sm text-cyan-400">
                {data.date}
              </span>

              <h2 className="text-3xl font-bold">
                {data.title}
              </h2>

              <p className="leading-8 text-slate-300">
                {data.description}
              </p>
            </div>
          </article>
        ) : null}
      </div>
    </main>
  );
}