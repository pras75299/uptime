"use client";

import React, { useMemo, useState } from "react";
import axios from "axios";
import { Globe, LoaderCircle, Plus, RefreshCcw, ShieldAlert, Timer } from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { API_BACKEND_URL } from "@/config";
import { useWebsites } from "@/hooks/useWebsites";

type UptimeStatus = "good" | "bad" | "unknown";

function getStatusClass(status: UptimeStatus) {
  if (status === "good") return "bg-emerald-400";
  if (status === "bad") return "bg-rose-400";
  return "bg-slate-500";
}

function StatusCircle({ status }: { status: UptimeStatus }) {
  return <div className={`h-3 w-3 rounded-full ${getStatusClass(status)}`} />;
}

function UptimeTicks({ ticks }: { ticks: UptimeStatus[] }) {
  return (
    <div className="flex gap-1">
      {ticks.map((tick, index) => (
        <div key={index} className={`h-2 w-full rounded-full ${getStatusClass(tick)}`} />
      ))}
    </div>
  );
}

function SummaryCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <Icon className="h-5 w-5 text-cyan-300" />
      </div>
      <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}

function CreateWebsiteModal({
  isOpen,
  isSubmitting,
  error,
  onClose,
}: {
  isOpen: boolean;
  isSubmitting: boolean;
  error: string | null;
  onClose: (url: string | null) => void;
}) {
  const [url, setUrl] = useState("");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[1.75rem] border border-white/10 bg-slate-900 p-6 shadow-2xl">
        <h2 className="text-xl font-semibold text-white">Add a monitor</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Enter a full URL. The API will normalize and validate it before saving the monitor.
        </p>
        <div className="mt-6">
          <label className="mb-2 block text-sm font-medium text-slate-300">Target URL</label>
          <input
            type="url"
            className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-slate-100 outline-none transition focus:border-cyan-400"
            placeholder="https://example.com/health"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            disabled={isSubmitting}
          />
          {error ? <p className="mt-3 text-sm text-rose-300">{error}</p> : null}
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => onClose(null)}
            className="rounded-full border border-white/10 px-4 py-2 text-sm font-medium text-slate-300"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onClose(url)}
            className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:bg-cyan-700"
            disabled={isSubmitting}
          >
            {isSubmitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Add website
          </button>
        </div>
      </div>
    </div>
  );
}

interface ProcessedWebsite {
  id: string;
  url: string;
  status: UptimeStatus;
  uptimePercentage: number;
  avgLatency: number;
  lastChecked: string;
  uptimeTicks: UptimeStatus[];
}

function WebsiteCard({ website }: { website: ProcessedWebsite }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/5">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-white/[0.04]"
        onClick={() => setIsExpanded((current) => !current)}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <StatusCircle status={website.status} />
            <h3 className="truncate text-base font-semibold text-white">{website.url}</h3>
          </div>
          <p className="mt-2 text-sm text-slate-400">
            {website.uptimePercentage.toFixed(2)}% uptime · avg latency {website.avgLatency.toFixed(0)} ms
          </p>
        </div>
        <div className="text-right text-sm text-slate-400">
          <p>{website.status === "good" ? "Operational" : website.status === "bad" ? "Issues detected" : "Awaiting checks"}</p>
          <p className="mt-1">Last checked: {website.lastChecked}</p>
        </div>
      </button>
      {isExpanded ? (
        <div className="border-t border-white/10 px-5 pb-5 pt-4">
          <p className="mb-3 text-sm text-slate-400">Last 30 minutes in 3-minute windows</p>
          <UptimeTicks ticks={website.uptimeTicks} />
        </div>
      ) : null}
    </div>
  );
}

export default function DashboardPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { websites, refreshWebsites, isLoading, error } = useWebsites();
  const { getToken, isLoaded } = useAuth();

  const processedWebsites = useMemo<ProcessedWebsite[]>(() => {
    return websites.map((website) => {
      const sortedTicks = [...website.ticks].sort(
        (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
      );

      const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
      const recentTicks = sortedTicks.filter((tick) => new Date(tick.createdAt) > thirtyMinutesAgo);
      const windows: UptimeStatus[] = [];

      for (let index = 0; index < 10; index += 1) {
        const windowStart = new Date(Date.now() - (index + 1) * 3 * 60 * 1000);
        const windowEnd = new Date(Date.now() - index * 3 * 60 * 1000);
        const windowTicks = recentTicks.filter((tick) => {
          const tickTime = new Date(tick.createdAt);
          return tickTime >= windowStart && tickTime < windowEnd;
        });

        const upTicks = windowTicks.filter((tick) => tick.status === "Good").length;
        windows[9 - index] =
          windowTicks.length === 0 ? "unknown" : upTicks / windowTicks.length >= 0.5 ? "good" : "bad";
      }

      const totalTicks = sortedTicks.length;
      const upTicks = sortedTicks.filter((tick) => tick.status === "Good").length;
      const uptimePercentage = totalTicks === 0 ? 100 : (upTicks / totalTicks) * 100;
      const avgLatency =
        totalTicks === 0 ? 0 : sortedTicks.reduce((sum, tick) => sum + tick.latency, 0) / totalTicks;

      return {
        id: website.id,
        url: website.url,
        status: windows[windows.length - 1] ?? "unknown",
        uptimePercentage,
        avgLatency,
        lastChecked: sortedTicks[0] ? new Date(sortedTicks[0].createdAt).toLocaleTimeString() : "Never",
        uptimeTicks: windows,
      };
    });
  }, [websites]);

  const totalMonitors = processedWebsites.length;
  const healthyMonitors = processedWebsites.filter((website) => website.status === "good").length;
  const averageUptime =
    processedWebsites.length === 0
      ? 0
      : processedWebsites.reduce((sum, website) => sum + website.uptimePercentage, 0) / processedWebsites.length;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">Control plane</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white">Website uptime dashboard</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
              Track recent monitor health, review latency trends, and add new targets from one place.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => refreshWebsites()}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-cyan-400/40"
            >
              <RefreshCcw className="h-4 w-4" />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                setCreateError(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
            >
              <Plus className="h-4 w-4" />
              Add website
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <SummaryCard title="Monitors" value={String(totalMonitors)} icon={Globe} />
          <SummaryCard title="Healthy now" value={String(healthyMonitors)} icon={ShieldAlert} />
          <SummaryCard title="Average uptime" value={`${averageUptime.toFixed(2)}%`} icon={Timer} />
        </div>

        <section className="mt-8 space-y-4">
          {isLoading ? (
            <div className="flex items-center gap-3 rounded-[1.75rem] border border-white/10 bg-white/5 p-5 text-slate-300">
              <LoaderCircle className="h-5 w-5 animate-spin" />
              Loading website monitors...
            </div>
          ) : null}

          {!isLoading && error ? (
            <div className="rounded-[1.75rem] border border-rose-400/30 bg-rose-400/10 p-5 text-sm text-rose-100">
              {error}
            </div>
          ) : null}

          {!isLoading && !error && processedWebsites.length === 0 ? (
            <div className="rounded-[1.75rem] border border-dashed border-white/15 bg-white/[0.03] p-8 text-center">
              <h2 className="text-xl font-semibold text-white">No monitors yet</h2>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                Add your first website to begin collecting validator checks and uptime history.
              </p>
            </div>
          ) : null}

          {!isLoading && !error
            ? processedWebsites.map((website) => <WebsiteCard key={website.id} website={website} />)
            : null}
        </section>
      </div>

      <CreateWebsiteModal
        isOpen={isModalOpen}
        isSubmitting={isSubmitting}
        error={createError}
        onClose={async (url) => {
          if (url === null) {
            setIsModalOpen(false);
            return;
          }

          try {
            setIsSubmitting(true);
            setCreateError(null);
            if (!isLoaded) {
              setCreateError("Authentication is still loading. Try again in a moment.");
              return;
            }

            const token = await getToken();
            if (!token) {
              setCreateError("You need to sign in again before creating a monitor.");
              return;
            }

            await axios.post(
              `${API_BACKEND_URL}/api/v1/website`,
              { url },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              },
            );
            setIsModalOpen(false);
            await refreshWebsites();
          } catch (requestError) {
            setCreateError(
              axios.isAxiosError(requestError)
                ? requestError.response?.data?.error || "Unable to create monitor."
                : "Unable to create monitor.",
            );
          } finally {
            setIsSubmitting(false);
          }
        }}
      />
    </main>
  );
}
