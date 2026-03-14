"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

interface Props {
  candidateId: string;
  currentStatus: string;
  statusColors: Record<string, string>;
}

const statuses = ["new", "reviewing", "shortlisted", "rejected", "hired"];

export default function CandidateStatusSelect({ candidateId, currentStatus, statusColors }: Props) {
  const [status, setStatus] = useState(currentStatus);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newStatus = e.target.value;
    setStatus(newStatus);
    startTransition(async () => {
      await fetch(`/api/candidates/${candidateId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      router.refresh();
    });
  }

  return (
    <select
      value={status}
      onChange={handleChange}
      disabled={isPending}
      className={`text-xs font-medium rounded-full px-2.5 py-1 border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60 capitalize ${statusColors[status] ?? "bg-slate-100 text-slate-600"}`}
    >
      {statuses.map((s) => (
        <option key={s} value={s} className="text-slate-900 bg-white capitalize">
          {s.charAt(0).toUpperCase() + s.slice(1)}
        </option>
      ))}
    </select>
  );
}
