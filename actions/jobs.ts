"use server";

import { connectDB } from "@/lib/db";
import Job from "@/models/Job";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

export interface JobFormData {
  title: string;
  description: string;
  requiredSkills: string[];
  department: string;
  location: string;
  type: "full-time" | "part-time" | "contract" | "internship";
  status: "open" | "closed" | "draft";
}

export async function createJobAction(
  data: JobFormData
): Promise<{ success: boolean; error?: string; jobId?: string }> {
  try {
    const session = await auth();
    const userId = (session?.user as { id?: string })?.id;
    if (!userId) return { success: false, error: "Unauthorized" };

    await connectDB();

    const job = await Job.create({
      ...data,
      createdBy: new mongoose.Types.ObjectId(userId),
    });

    revalidatePath("/jobs");
    revalidatePath("/dashboard");

    return { success: true, jobId: job._id.toString() };
  } catch (error) {
    console.error("Create job error:", error);
    return { success: false, error: "Failed to create job" };
  }
}

export async function updateJobAction(
  jobId: string,
  data: Partial<JobFormData>
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await auth();
    if (!(session?.user as { id?: string })?.id) return { success: false, error: "Unauthorized" };

    await connectDB();
    await Job.findByIdAndUpdate(jobId, data, { runValidators: true });
    revalidatePath("/jobs");

    return { success: true };
  } catch (error) {
    console.error("Update job error:", error);
    return { success: false, error: "Failed to update job" };
  }
}

export async function deleteJobAction(
  jobId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await auth();
    if (!(session?.user as { id?: string })?.id) return { success: false, error: "Unauthorized" };

    await connectDB();
    await Job.findByIdAndDelete(jobId);
    revalidatePath("/jobs");
    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    console.error("Delete job error:", error);
    return { success: false, error: "Failed to delete job" };
  }
}
