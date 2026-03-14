"use server";

import { signIn, signOut } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";

export async function loginAction(
  _prevState: { error?: string },
  formData: FormData
): Promise<{ error?: string }> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/dashboard",
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid email or password" };
        default:
          return { error: "Authentication failed. Please try again." };
      }
    }
    throw error;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}

export async function registerUserAction(data: {
  email: string;
  password: string;
  name: string;
  role?: "admin" | "hr" | "viewer";
}): Promise<{ success: boolean; error?: string }> {
  try {
    await connectDB();

    const existingUser = await User.findOne({ email: data.email.toLowerCase() });
    if (existingUser) {
      return { success: false, error: "User with this email already exists" };
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    await User.create({
      email: data.email.toLowerCase(),
      password: hashedPassword,
      name: data.name,
      role: data.role ?? "hr",
    });

    return { success: true };
  } catch (error) {
    console.error("Register error:", error);
    return { success: false, error: "Failed to create user" };
  }
}
