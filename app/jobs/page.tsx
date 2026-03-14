import { connectDB } from "@/lib/db";
import Job from "@/models/Job";
import Candidate from "@/models/Candidate";
import Link from "next/link";
import { Plus, Briefcase, MapPin, Clock, Users, ArrowUpRight } from "lucide-react";
import DeleteJobButton from "@/components/forms/DeleteJobButton";

async function getJobs() {
  await connectDB();
  const jobs = await Job.find().sort({ createdAt: -1 }).lean();

  const jobsWithCounts = await Promise.all(
    jobs.map(async (job) => {
      const count = await Candidate.countDocuments({ jobId: job._id });
      return { ...job, applicantCount: count };
    })
  );

  return jobsWithCounts;
}

const statusColors: Record<string, string> = {
  open: "bg-emerald-100 text-emerald-700",
  closed: "bg-red-100 text-red-700",
  draft: "bg-slate-100 text-slate-600",
};

const typeColors: Record<string, string> = {
  "full-time": "bg-indigo-50 text-indigo-700",
  "part-time": "bg-purple-50 text-purple-700",
  contract: "bg-amber-50 text-amber-700",
  internship: "bg-cyan-50 text-cyan-700",
};

export default async function JobsPage() {
  const jobs = await getJobs();

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Jobs</h1>
          <p className="text-slate-500 mt-1 text-sm">
            {jobs.length} {jobs.length === 1 ? "position" : "positions"} posted
          </p>
        </div>
        <Link href="/jobs/new" className="btn-primary">
          <Plus className="w-4 h-4" />
          Post New Job
        </Link>
      </div>

      {jobs.length === 0 ? (
        <div className="card py-20 text-center">
          <Briefcase className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No jobs yet</p>
          <p className="text-slate-400 text-sm mt-1">
            Create your first job posting to start collecting applications.
          </p>
          <Link href="/jobs/new" className="btn-primary mt-5 inline-flex">
            <Plus className="w-4 h-4" />
            Post First Job
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <div key={job._id?.toString()} className="card p-6 hover:shadow-md transition">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="font-semibold text-slate-900 text-lg">
                      {job.title}
                    </h3>
                    <span className={`badge ${statusColors[job.status]}`}>
                      {job.status}
                    </span>
                    <span className={`badge ${typeColors[job.type]}`}>
                      {job.type}
                    </span>
                  </div>

                  <p className="text-sm text-slate-500 mt-2 line-clamp-2">
                    {job.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-400">
                    {job.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {job.location}
                      </span>
                    )}
                    {job.department && (
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5" />
                        {job.department}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {job.applicantCount} applicant{job.applicantCount !== 1 ? "s" : ""}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {job.requiredSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {job.requiredSkills.slice(0, 6).map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600 font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.requiredSkills.length > 6 && (
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-400">
                          +{job.requiredSkills.length - 6} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    href={`/candidates?jobId=${job._id}`}
                    className="btn-secondary text-xs px-3 py-2"
                  >
                    <Users className="w-3.5 h-3.5" />
                    Candidates
                  </Link>
                  <Link
                    href={`/jobs/${job._id}`}
                    className="btn-secondary text-xs px-3 py-2"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    View
                  </Link>
                  <DeleteJobButton jobId={job._id?.toString() ?? ""} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
