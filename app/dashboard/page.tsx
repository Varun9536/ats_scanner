import { connectDB } from "@/lib/db";
import Job from "@/models/Job";
import Candidate from "@/models/Candidate";
import { auth } from "@/lib/auth";
import Link from "next/link";
import {
  Users,
  Briefcase,
  TrendingUp,
  Clock,
  ArrowUpRight,
  Plus,
  Upload,
} from "lucide-react";
import { getScoreBadge } from "@/utils/ats-scorer";

async function getDashboardData() {
  await connectDB();

  const [totalJobs, totalCandidates, recentCandidates, avgScoreResult] =
    await Promise.all([
      Job.countDocuments(),
      Candidate.countDocuments(),
      Candidate.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("jobId", "title")
        .lean(),
      Candidate.aggregate([
        { $group: { _id: null, avg: { $avg: "$atsScore" } } },
      ]),
    ]);

  const avgScore = avgScoreResult[0]?.avg ?? 0;

  return { totalJobs, totalCandidates, recentCandidates, avgScore };
}

export default async function DashboardPage() {
  const session = await auth();
  const { totalJobs, totalCandidates, recentCandidates, avgScore } =
    await getDashboardData();

  const stats = [
    {
      label: "Total Jobs",
      value: totalJobs,
      icon: Briefcase,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
      href: "/jobs",
    },
    {
      label: "Total Candidates",
      value: totalCandidates,
      icon: Users,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      href: "/candidates",
    },
    {
      label: "Avg ATS Score",
      value: `${Math.round(avgScore)}%`,
      icon: TrendingUp,
      color: "text-amber-600",
      bg: "bg-amber-50",
      href: "/candidates",
    },
  ];

  return (
    <div className="space-y-8 animate-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Good morning, {session?.user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Here&apos;s what&apos;s happening with your hiring pipeline.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/jobs/new" className="btn-primary">
            <Plus className="w-4 h-4" /> Post Job
          </Link>
          <Link href="/upload-resume" className="btn-secondary">
            <Upload className="w-4 h-4" /> Upload Resume
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="card p-6 flex items-center gap-4 hover:shadow-md transition-shadow group"
          >
            <div className={`${stat.bg} p-3 rounded-xl flex-shrink-0`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div className="min-w-0">
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-0.5">
                {stat.value}
              </p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition ml-auto" />
          </Link>
        ))}
      </div>

      {/* Recent Applicants */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            <h2 className="font-semibold text-slate-900">Recent Applicants</h2>
          </div>
          <Link
            href="/candidates"
            className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
          >
            View all <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentCandidates.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Users className="w-10 h-10 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No candidates yet</p>
            <Link
              href="/upload-resume"
              className="mt-3 inline-block text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Upload first resume →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {recentCandidates.map((c) => {
              const badge = getScoreBadge(c.atsScore);
              const job = c.jobId as unknown as { title?: string } | null;
              return (
                <div
                  key={c._id?.toString()}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50/50 transition"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold uppercase flex-shrink-0">
                    {c.name?.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {c.name}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {job?.title ?? "Unknown job"} • {c.email}
                    </p>
                  </div>
                  <span
                    className={`badge ${badge.bg} ${badge.color} flex-shrink-0`}
                  >
                    {c.atsScore}%
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Link
          href="/jobs/new"
          className="card p-5 hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="bg-indigo-50 p-3 rounded-xl">
            <Briefcase className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <p className="font-semibold text-slate-900 text-sm">Post a New Job</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Define requirements and start collecting resumes
            </p>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition ml-auto" />
        </Link>
        <Link
          href="/upload-resume"
          className="card p-5 hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="bg-emerald-50 p-3 rounded-xl">
            <Upload className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="font-semibold text-slate-900 text-sm">Upload a Resume</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Parse and score a candidate against a job
            </p>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-500 transition ml-auto" />
        </Link>
      </div>
    </div>
  );
}
