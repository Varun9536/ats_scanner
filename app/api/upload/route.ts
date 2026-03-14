import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Candidate from "@/models/Candidate";
import Job from "@/models/Job";
import { parseResume, validateResumeFile, generateSafeFileName } from "@/utils/resume-parser";
import { calculateATSScore } from "@/utils/ats-scorer";
import path from "path";
import fs from "fs/promises";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    // Auth check
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse multipart form
    const formData = await req.formData();
    const name = (formData.get("name") as string)?.trim();
    const email = (formData.get("email") as string)?.trim().toLowerCase();
    const phone = (formData.get("phone") as string)?.trim() ?? "";
    const jobId = formData.get("jobId") as string;
    const file = formData.get("resume") as File | null;

    // Validate inputs
    if (!name || !email || !jobId || !file) {
      return NextResponse.json(
        { error: "Name, email, job, and resume file are required." },
        { status: 400 }
      );
    }

    // Validate email
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
    }

    // Validate file
    const { valid, error: fileError } = validateResumeFile(file.name, file.size);
    if (!valid) {
      return NextResponse.json({ error: fileError }, { status: 400 });
    }

    await connectDB();

    // Check job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    // Ensure uploads dir exists
    const uploadsDir = path.join(process.cwd(), "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });

    // Save file
    const safeFileName = generateSafeFileName(file.name);
    const filePath = path.join(uploadsDir, safeFileName);
    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(filePath, Buffer.from(arrayBuffer));

    // Parse resume
    let parsedText = "";
    try {
      parsedText = await parseResume(filePath);
    } catch (parseErr) {
      console.warn("Resume parsing failed:", parseErr);
      // Continue without parsed text - still save candidate
    }

    // Calculate ATS score
    const { score, matchedSkills, missingSkills } = calculateATSScore(
      parsedText,
      job.requiredSkills
    );

    // Save candidate
    const candidate = await Candidate.create({
      name,
      email,
      phone,
      jobId,
      resumeUrl: `/uploads/${safeFileName}`,
      resumeFileName: file.name,
      parsedText,
      atsScore: score,
      matchedSkills,
      status: "new",
    });

    return NextResponse.json({
      success: true,
      candidate: {
        id: candidate._id.toString(),
        name: candidate.name,
        email: candidate.email,
        atsScore: candidate.atsScore,
        matchedSkills,
        missingSkills,
      },
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Internal server error. Please try again." },
      { status: 500 }
    );
  }
}
