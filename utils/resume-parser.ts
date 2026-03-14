import path from "path";
import fs from "fs/promises";

/**
 * Parse resume file and extract text
 * Supports PDF and DOCX formats
 */
export async function parseResume(filePath: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase();

  try {
    if (ext === ".pdf") {
      return await parsePDF(filePath);
    } else if (ext === ".docx" || ext === ".doc") {
      return await parseDOCX(filePath);
    } else {
      throw new Error(`Unsupported file type: ${ext}`);
    }
  } catch (error) {
    console.error("Error parsing resume:", error);
    throw new Error(`Failed to parse resume: ${(error as Error).message}`);
  }
}

async function parsePDF(filePath: string): Promise<string> {
  // Dynamic import to avoid issues with server components
  const pdfParse = (await import("pdf-parse")).default;
  const buffer = await fs.readFile(filePath);
  const data = await pdfParse(buffer);
  return data.text.trim();
}

async function parseDOCX(filePath: string): Promise<string> {
  const mammoth = await import("mammoth");
  const buffer = await fs.readFile(filePath);
  const result = await mammoth.extractRawText({ buffer });
  return result.value.trim();
}

/**
 * Validate file type and size
 */
export function validateResumeFile(
  fileName: string,
  fileSize: number
): { valid: boolean; error?: string } {
  const allowedTypes = [".pdf", ".docx", ".doc"];
  const maxSize = parseInt(process.env.MAX_FILE_SIZE ?? "10485760"); // 10MB default
  const ext = path.extname(fileName).toLowerCase();

  if (!allowedTypes.includes(ext)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed types: ${allowedTypes.join(", ")}`,
    };
  }

  if (fileSize > maxSize) {
    return {
      valid: false,
      error: `File too large. Maximum size: ${maxSize / 1024 / 1024}MB`,
    };
  }

  return { valid: true };
}

/**
 * Generate safe filename
 */
export function generateSafeFileName(originalName: string): string {
  const ext = path.extname(originalName);
  const baseName = path.basename(originalName, ext)
    .replace(/[^a-zA-Z0-9-_]/g, "_")
    .substring(0, 50);
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${baseName}_${timestamp}_${random}${ext}`;
}
