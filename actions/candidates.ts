"use server";

import { connectDB } from "@/lib/db";
import Candidate from "@/models/Candidate";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function updateCandidateStatusAction(
  candidateId: string,
  status: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    await connectDB();
    await Candidate.findByIdAndUpdate(candidateId, { status });
    revalidatePath("/candidates");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to update status" };
  }
}

export async function deleteCandidateAction(
  candidateId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await auth();
    if (!session) return { success: false, error: "Unauthorized" };

    await connectDB();
    await Candidate.findByIdAndDelete(candidateId);
    revalidatePath("/candidates");
    return { success: true };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to delete candidate" };
  }
}
