import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Job from "@/models/Job";
import bcrypt from "bcryptjs";

export async function GET() {
  // Only allow in development
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not allowed in production" }, { status: 403 });
  }

  try {
    await connectDB();

    // Create demo HR user
    const existingUser = await User.findOne({ email: "hr@demo.com" });
    let user = existingUser;

    if (!existingUser) {
      const hashedPassword = await bcrypt.hash("password123", 12);
      user = await User.create({
        email: "hr@demo.com",
        password: hashedPassword,
        name: "Alex Johnson",
        role: "hr",
      });
    }

    // Create demo jobs
    const existingJobs = await Job.countDocuments();
    const jobs = [];

    if (existingJobs === 0) {
      const j1 = await Job.create({
        title: "Senior Frontend Engineer",
        description:
          "We are looking for a Senior Frontend Engineer to join our product team. You will build responsive web applications, collaborate with designers, and mentor junior developers.",
        requiredSkills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "GraphQL", "Jest"],
        department: "Engineering",
        location: "Remote",
        type: "full-time",
        status: "open",
        createdBy: user!._id,
      });

      const j2 = await Job.create({
        title: "Backend Node.js Developer",
        description:
          "Join our backend team to build scalable APIs and microservices. You'll work with Node.js, MongoDB, and cloud infrastructure.",
        requiredSkills: ["Node.js", "Express", "MongoDB", "TypeScript", "Docker", "AWS", "REST API"],
        department: "Engineering",
        location: "New York, NY",
        type: "full-time",
        status: "open",
        createdBy: user!._id,
      });

      const j3 = await Job.create({
        title: "Product Designer",
        description:
          "We need a talented Product Designer to craft beautiful, user-centric interfaces. You'll own the design process from research to final assets.",
        requiredSkills: ["Figma", "UI/UX", "Prototyping", "User Research", "Design Systems"],
        department: "Design",
        location: "Remote",
        type: "full-time",
        status: "open",
        createdBy: user!._id,
      });

      jobs.push(j1, j2, j3);
    }

    return NextResponse.json({
      success: true,
      message: "Demo data created successfully!",
      credentials: { email: "hr@demo.com", password: "password123" },
      jobs: jobs.length > 0 ? `${jobs.length} jobs created` : "Jobs already exist",
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json({ error: "Seed failed" }, { status: 500 });
  }
}
