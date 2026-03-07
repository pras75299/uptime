"use client";

import { ArrowRight, Bell, Gauge, Globe, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";

const features = [
  {
    title: "Distributed checks",
    description:
      "Dispatch monitor jobs to connected validators and verify uptime from multiple machines.",
    icon: Globe,
  },
  {
    title: "Fast incident visibility",
    description:
      "See the latest state, recent check windows, and uptime percentages without digging through logs.",
    icon: Bell,
  },
  {
    title: "Signed validator reports",
    description:
      "Workers sign challenge messages before the hub records results, reducing spoofed check submissions.",
    icon: ShieldCheck,
  },
];

const stats = [
  { label: "Check cadence", value: "60s" },
  { label: "Recent window", value: "30 min" },
  { label: "Transport", value: "WS + REST" },
];

export default function HomePage() {
  const router = useRouter();

  return (
    <main className="min-h-screen overflow-hidden bg-slate-950 text-slate-50">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.18),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(249,115,22,0.16),_transparent_25%),linear-gradient(180deg,_#020617_0%,_#0f172a_60%,_#111827_100%)]" />
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200">
            <Gauge className="h-4 w-4" />
            Built for uptime monitoring
          </div>
          <div className="space-y-5">
            <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">
              Monitor websites with a distributed validator network.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-300">
              DPIN Uptime combines a central control plane with independent validators so you can
              track outages, spot degraded performance, and review recent health at a glance.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => router.push("/dashboard")}
              className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
            >
              Open dashboard
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="#system"
              className="rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
            >
              View architecture
            </a>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur"
              >
                <div className="text-2xl font-semibold text-white">{stat.value}</div>
                <div className="mt-1 text-sm text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 rounded-[2rem] bg-cyan-400/10 blur-3xl" />
          <div className="relative rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/50 backdrop-blur">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-sm text-slate-400">Live overview</p>
                <h2 className="text-xl font-semibold text-white">Monitor status board</h2>
              </div>
              <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300">
                Healthy
              </span>
            </div>
            <div className="mt-6 space-y-4">
              {[
                { url: "https://api.example.com/health", uptime: "99.98%", latency: "182 ms" },
                { url: "https://app.example.com", uptime: "99.92%", latency: "244 ms" },
                { url: "https://status.example.com", uptime: "100.00%", latency: "96 ms" },
              ].map((row) => (
                <div
                  key={row.url}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-medium text-white">{row.url}</div>
                      <div className="mt-2 flex gap-1">
                        {Array.from({ length: 10 }).map((_, index) => (
                          <span
                            key={index}
                            className={`h-2 w-7 rounded-full ${
                              index === 7 ? "bg-amber-400" : "bg-emerald-400"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="text-right text-sm text-slate-300">
                      <div>{row.uptime}</div>
                      <div className="text-slate-500">{row.latency}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="system" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="rounded-[1.75rem] border border-white/10 bg-white/5 p-6 backdrop-blur"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-400/15 text-orange-300">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-white">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">{feature.description}</p>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
