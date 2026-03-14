"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Upload, FileText, X, CheckCircle2, Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface Job {
  _id: string;
  title: string;
}

export default function UploadResumePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultJobId = searchParams.get("jobId") ?? "";
  const [isPending, startTransition] = useTransition();
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [result, setResult] = useState<{
    name: string;
    atsScore: number;
    matchedSkills: string[];
    missingSkills: string[];
  } | null>(null);

  useEffect(() => {
    fetch("/api/jobs").then((r) => r.json()).then((d) => setJobs(d.jobs ?? []));
  }, []);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) validateAndSetFile(dropped);
  }

  function validateAndSetFile(f: File) {
    const allowedTypes = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/msword"];
    if (!allowedTypes.includes(f.type) && !f.name.match(/\.(pdf|docx|doc)$/i)) {
      setError("Only PDF and DOCX files are allowed.");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError("File must be under 10MB.");
      return;
    }
    setError("");
    setFile(f);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) return setError("Please select a resume file.");
    setError("");
    setResult(null);

    const formData = new FormData(e.currentTarget);
    formData.set("resume", file);

    startTransition(async () => {
      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Upload failed");

        setResult({
          name: data.candidate.name,
          atsScore: data.candidate.atsScore,
          matchedSkills: data.candidate.matchedSkills ?? [],
          missingSkills: data.candidate.missingSkills ?? [],
        });
      } catch (err) {
        setError((err as Error).message);
      }
    });
  }

  if (result) {
    const scoreColor =
      result.atsScore >= 80 ? "text-emerald-600" :
      result.atsScore >= 60 ? "text-blue-600" :
      result.atsScore >= 40 ? "text-amber-600" : "text-red-600";

    return (
      <div className="space-y-6 animate-in max-w-2xl">
        <h1 className="text-2xl font-bold text-slate-900">Upload Result</h1>
        <div className="card p-8 text-center space-y-5">
          <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto" />
          <div>
            <h2 className="text-xl font-bold text-slate-900">{result.name}</h2>
            <p className="text-slate-500 text-sm mt-1">Resume processed successfully</p>
          </div>

          <div>
            <div className={`text-5xl font-black ${scoreColor} mb-1`}>{result.atsScore}%</div>
            <div className="text-sm text-slate-500">ATS Match Score</div>
            <div className="w-full h-2 bg-slate-100 rounded-full mt-3 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  result.atsScore >= 80 ? "bg-emerald-500" :
                  result.atsScore >= 60 ? "bg-blue-500" :
                  result.atsScore >= 40 ? "bg-amber-500" : "bg-red-400"
                }`}
                style={{ width: `${result.atsScore}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-left">
            {result.matchedSkills.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-2">
                  ✓ Matched ({result.matchedSkills.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {result.matchedSkills.map((s) => (
                    <span key={s} className="badge bg-emerald-100 text-emerald-700">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {result.missingSkills.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-red-600 uppercase tracking-wider mb-2">
                  ✗ Missing ({result.missingSkills.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingSkills.map((s) => (
                    <span key={s} className="badge bg-red-100 text-red-600">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3 justify-center pt-2">
            <button onClick={() => { setResult(null); setFile(null); }} className="btn-secondary">
              Upload Another
            </button>
            <Link href="/candidates" className="btn-primary">
              View All Candidates
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in max-w-2xl">
      <div className="flex items-center gap-4">
        <Link href="/candidates" className="btn-secondary px-3 py-2">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Upload Resume</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Parse and score a candidate&apos;s resume against a job.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-8 space-y-6">
        {error && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Candidate info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input name="name" required type="text" placeholder="Jane Smith" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Email <span className="text-red-500">*</span>
            </label>
            <input name="email" required type="email" placeholder="jane@example.com" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Phone
            </label>
            <input name="phone" type="tel" placeholder="+1 (555) 000-0000" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Job Position <span className="text-red-500">*</span>
            </label>
            <select name="jobId" required defaultValue={defaultJobId} className="input-field">
              <option value="">Select a job…</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>{j.title}</option>
              ))}
            </select>
          </div>
        </div>

        {/* File drop zone */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Resume File <span className="text-red-500">*</span>
          </label>
          <div
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
              dragOver
                ? "border-indigo-400 bg-indigo-50"
                : file
                ? "border-emerald-300 bg-emerald-50"
                : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
            }`}
            onClick={() => document.getElementById("file-input")?.click()}
          >
            <input
              id="file-input"
              type="file"
              accept=".pdf,.docx,.doc"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) validateAndSetFile(f);
              }}
            />

            {file ? (
              <div className="flex items-center justify-center gap-3">
                <FileText className="w-8 h-8 text-emerald-500" />
                <div className="text-left">
                  <p className="font-medium text-emerald-800 text-sm">{file.name}</p>
                  <p className="text-xs text-emerald-600">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setFile(null); }}
                  className="ml-2 p-1 rounded hover:bg-emerald-200 transition"
                >
                  <X className="w-4 h-4 text-emerald-700" />
                </button>
              </div>
            ) : (
              <div>
                <Upload className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 text-sm font-medium">
                  Drop your resume here or{" "}
                  <span className="text-indigo-600 hover:underline">browse</span>
                </p>
                <p className="text-xs text-slate-400 mt-1">PDF, DOCX up to 10MB</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3 pt-1 border-t border-slate-100">
          <button type="submit" disabled={isPending || !file} className="btn-primary">
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing…
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload & Score Resume
              </>
            )}
          </button>
          <Link href="/candidates" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
