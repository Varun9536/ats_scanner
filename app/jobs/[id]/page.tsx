import { connectDB } from "@/lib/db";
import Job from "@/models/Job";
import Candidate from "@/models/Candidate";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Briefcase, Users, Clock, CheckCircle2, Upload } from "lucide-react";
import { getScoreBadge } from "@/utils/ats-scorer";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await connectDB();

  const job = await Job.findById(id).lean();
  if (!job) notFound();

  const candidates = await Candidate.find({ jobId: id })
    .sort({ atsScore: -1 })
    .lean();

  const statusColors: Record<string, string> = {
    open: "bg-emerald-100 text-emerald-700",
    closed: "bg-red-100 text-red-700",
    draft: "bg-slate-100 text-slate-600",
  };

  return (
    <div className="space-y-6 animate-in max-w-5xl">
      <div className="flex items-center gap-4">
        <Link href="/jobs" className="btn-secondary px-3 py-2">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
            <span className={`badge ${statusColors[job.status]}`}>{job.status}</span>
          </div>
          <div className="flex items-center gap-4 mt-1 text-sm text-slate-400 flex-wrap">
            {job.department && (
              <span className="flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5" />
                {job.department}
              </span>
            )}
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {job.location}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {new Date(job.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        <Link
          href={`/upload-resume?jobId=${job._id}`}
          className="btn-primary"
        >
          <Upload className="w-4 h-4" />
          Add Candidate
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-6">
            <h2 className="font-semibold text-slate-900 mb-3">Description</h2>
            <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
              {job.description}
            </p>
          </div>

          {/* Candidates table */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-400" />
                <h2 className="font-semibold text-slate-900">
                  Candidates ({candidates.length})
                </h2>
              </div>
            </div>
            {candidates.length === 0 ? (
              <div className="py-12 text-center">
                <Users className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                <p className="text-slate-400 text-sm">No candidates yet</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-xs font-medium text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3 text-left">Candidate</th>
                    <th className="px-6 py-3 text-left">Status</th>
                    <th className="px-6 py-3 text-right">ATS Score</th>
                    <th className="px-6 py-3 text-right">Resume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {candidates.map((c) => {
                    const badge = getScoreBadge(c.atsScore);
                    return (
                      <tr key={c._id?.toString()} className="hover:bg-slate-50/50">
                        <td className="px-6 py-3">
                          <div className="font-medium text-slate-900">{c.name}</div>
                          <div className="text-slate-400 text-xs">{c.email}</div>
                        </td>
                        <td className="px-6 py-3">
                          <span className="badge bg-slate-100 text-slate-600 capitalize">{c.status}</span>
                        </td>
                        <td className="px-6 py-3 text-right">
                          <span className={`badge ${badge.bg} ${badge.color}`}>
                            {c.atsScore}%
                          </span>
                        </td>
                        <td className="px-6 py-3 text-right">
                          <a
                            href={c.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:text-indigo-700 font-medium text-xs"
                          >
                            Download
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Skills sidebar */}
        <div className="space-y-5">
          <div className="card p-6">
            <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-indigo-500" />
              Required Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {job.requiredSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-semibold text-slate-900 mb-3">Stats</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Total applicants</dt>
                <dd className="font-semibold text-slate-900">{candidates.length}</dd>
              </div>
              {candidates.length > 0 && (
                <>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Avg ATS score</dt>
                    <dd className="font-semibold text-slate-900">
                      {Math.round(
                        candidates.reduce((a, c) => a + c.atsScore, 0) /
                          candidates.length
                      )}%
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Top score</dt>
                    <dd className="font-semibold text-slate-900">
                      {candidates[0].atsScore}%
                    </dd>
                  </div>
                </>
              )}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
