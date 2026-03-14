"use client";

import { useRouter, useSearchParams } from "next/navigation";

interface Job {
  _id: string;
  title: string;
}

interface Props {
  jobs: Job[];
  currentJobId?: string;
  currentStatus?: string;
  currentSort?: string;
  currentOrder?: string;
}

export default function CandidateFilters({
  jobs,
  currentJobId = "",
  currentStatus = "",
  currentSort = "atsScore",
  currentOrder = "desc",
}: Props) {
  const router = useRouter();

  function buildHref(overrides: Record<string, string>) {
    const params = new URLSearchParams({
      sort: currentSort,
      order: currentOrder,
      ...(currentJobId && { jobId: currentJobId }),
      ...(currentStatus && { status: currentStatus }),
      ...overrides,
    });
    // Remove empty values
    Array.from(params.keys()).forEach((k) => {
      if (!params.get(k)) params.delete(k);
    });
    return `/candidates?${params.toString()}`;
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Job filter */}
      <select
        value={currentJobId}
        onChange={(e) =>
          router.push(buildHref({ jobId: e.target.value }))
        }
        className="text-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
      >
        <option value="">All Jobs</option>
        {jobs.map((j) => (
          <option key={j._id} value={j._id}>
            {j.title}
          </option>
        ))}
      </select>

      {/* Status filter */}
      <select
        value={currentStatus}
        onChange={(e) =>
          router.push(buildHref({ status: e.target.value }))
        }
        className="text-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
      >
        <option value="">All Statuses</option>
        {["new", "reviewing", "shortlisted", "rejected", "hired"].map((s) => (
          <option key={s} value={s}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </option>
        ))}
      </select>

      {/* Clear filters */}
      {(currentJobId || currentStatus) && (
        <button
          onClick={() => router.push("/candidates")}
          className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
