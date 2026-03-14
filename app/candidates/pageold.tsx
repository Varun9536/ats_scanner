import { connectDB } from "@/lib/db";
import Candidate from "@/models/Candidate";
import Job from "@/models/Job";
import Link from "next/link";
import { Users, Upload, Download, ArrowUpDown, Filter } from "lucide-react";
import { getScoreBadge } from "@/utils/ats-scorer";
import CandidateStatusSelect from "@/components/forms/CandidateStatusSelect";

interface SearchParams {
  sort?: string;
  order?: string;
  jobId?: string;
  status?: string;
}

async function getCandidates(searchParams: SearchParams) {
  await connectDB();

  const query: Record<string, unknown> = {};
  if (searchParams.jobId) query.jobId = searchParams.jobId;
  if (searchParams.status) query.status = searchParams.status;

  const sortField = searchParams.sort ?? "atsScore";
  const sortOrder = searchParams.order === "asc" ? 1 : -1;

  const candidates = await Candidate.find(query)
    .sort({ [sortField]: sortOrder })
    .populate("jobId", "title")
    .lean();

  const jobs = await Job.find().select("title _id").lean();

  return { candidates, jobs };
}

const statusColors: Record<string, string> = {
  new: "bg-slate-100 text-slate-600",
  reviewing: "bg-blue-100 text-blue-700",
  shortlisted: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
  hired: "bg-purple-100 text-purple-700",
};

export default async function CandidatesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { candidates, jobs } = await getCandidates(params);

  const currentSort = params.sort ?? "atsScore";
  const currentOrder = params.order ?? "desc";

  function sortHref(field: string) {
    const order = currentSort === field && currentOrder === "desc" ? "asc" : "desc";
    const query = new URLSearchParams({ sort: field, order });
    if (params.jobId) query.set("jobId", params.jobId);
    if (params.status) query.set("status", params.status);
    return `/candidates?${query.toString()}`;
  }

  function filterHref(extra: Record<string, string>) {
    const query = new URLSearchParams({
      sort: currentSort,
      order: currentOrder,
      ...extra,
    });
    return `/candidates?${query.toString()}`;
  }

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Candidates</h1>
          <p className="text-slate-500 mt-1 text-sm">
            {candidates.length} candidate{candidates.length !== 1 ? "s" : ""} found
          </p>
        </div>
        <Link href="/upload-resume" className="btn-primary">
          <Upload className="w-4 h-4" />
          Upload Resume
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <Filter className="w-4 h-4 text-slate-400" />
        <select
          defaultValue={params.jobId ?? ""}
          onChange={(e) =>
            (window.location.href = filterHref(
              e.target.value ? { jobId: e.target.value } : {}
            ))
          }
          className="text-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
        >
          <option value="">All Jobs</option>
          {jobs.map((j) => (
            <option key={j._id?.toString()} value={j._id?.toString()}>
              {j.title}
            </option>
          ))}
        </select>

        <select
          defaultValue={params.status ?? ""}
          onChange={(e) =>
            (window.location.href = filterHref(
              e.target.value ? { status: e.target.value } : {}
            ))
          }
          className="text-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
        >
          <option value="">All Statuses</option>
          {["new", "reviewing", "shortlisted", "rejected", "hired"].map((s) => (
            <option key={s} value={s} className="capitalize">
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>

        {(params.jobId || params.status) && (
          <Link
            href="/candidates"
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
          >
            Clear filters
          </Link>
        )}
      </div>

      {/* Table */}
      {candidates.length === 0 ? (
        <div className="card py-20 text-center">
          <Users className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No candidates found</p>
          <p className="text-slate-400 text-sm mt-1">
            Upload a resume to add your first candidate.
          </p>
          <Link href="/upload-resume" className="btn-primary mt-5 inline-flex">
            <Upload className="w-4 h-4" />
            Upload Resume
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5 text-left">Candidate</th>
                  <th className="px-6 py-3.5 text-left">
                    <Link
                      href={sortHref("createdAt")}
                      className="flex items-center gap-1 hover:text-slate-700 transition"
                    >
                      Applied
                      <ArrowUpDown className="w-3 h-3" />
                    </Link>
                  </th>
                  <th className="px-6 py-3.5 text-left">Job Applied</th>
                  <th className="px-6 py-3.5 text-left">Status</th>
                  <th className="px-6 py-3.5 text-right">
                    <Link
                      href={sortHref("atsScore")}
                      className="inline-flex items-center gap-1 hover:text-slate-700 transition"
                    >
                      ATS Score
                      <ArrowUpDown className="w-3 h-3" />
                    </Link>
                  </th>
                  <th className="px-6 py-3.5 text-right">Resume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {candidates.map((c) => {
                  const badge = getScoreBadge(c.atsScore);
                  const job = c.jobId as unknown as { title?: string } | null;
                  return (
                    <tr key={c._id?.toString()} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold uppercase flex-shrink-0">
                            {c.name?.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium text-slate-900">{c.name}</div>
                            <div className="text-slate-400 text-xs">{c.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-xs">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-slate-700">{job?.title ?? "—"}</span>
                      </td>
                      <td className="px-6 py-4">
                        <CandidateStatusSelect
                          candidateId={c._id?.toString() ?? ""}
                          currentStatus={c.status}
                          statusColors={statusColors}
                        />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-16 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                c.atsScore >= 80
                                  ? "bg-emerald-500"
                                  : c.atsScore >= 60
                                  ? "bg-blue-500"
                                  : c.atsScore >= 40
                                  ? "bg-amber-500"
                                  : "bg-red-400"
                              }`}
                              style={{ width: `${c.atsScore}%` }}
                            />
                          </div>
                          <span className={`badge ${badge.bg} ${badge.color} w-14 justify-center`}>
                            {c.atsScore}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <a
                          href={c.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700 font-medium text-xs"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
