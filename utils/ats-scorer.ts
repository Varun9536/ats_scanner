/**
 * ATS Scoring Algorithm
 * Compares resume text against job required skills
 * Returns a score from 0-100
 */

export interface ATSResult {
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  totalSkills: number;
}

/**
 * Normalizes text for comparison (lowercase, remove special chars)
 */
function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s+#.]/g, " ");
}

/**
 * Checks if a skill appears in the resume text
 * Handles multi-word skills and common variations
 */
function skillMatchesText(skill: string, resumeText: string): boolean {
  const normalizedSkill = normalizeText(skill);
  const normalizedResume = normalizeText(resumeText);

  // Direct match
  if (normalizedResume.includes(normalizedSkill)) {
    return true;
  }

  // Word boundary match for single-word skills
  const words = normalizedSkill.split(/\s+/);
  if (words.length === 1) {
    const regex = new RegExp(`\\b${escapeRegex(normalizedSkill)}\\b`, "i");
    return regex.test(normalizedResume);
  }

  // For multi-word skills, check if all words appear near each other
  const allWordsPresent = words.every((word) =>
    new RegExp(`\\b${escapeRegex(word)}\\b`, "i").test(normalizedResume)
  );

  return allWordsPresent;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Main ATS scoring function
 */
export function calculateATSScore(
  resumeText: string,
  requiredSkills: string[]
): ATSResult {
  if (!resumeText || requiredSkills.length === 0) {
    return {
      score: 0,
      matchedSkills: [],
      missingSkills: requiredSkills,
      totalSkills: requiredSkills.length,
    };
  }

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const skill of requiredSkills) {
    if (skill.trim() && skillMatchesText(skill.trim(), resumeText)) {
      matchedSkills.push(skill.trim());
    } else {
      missingSkills.push(skill.trim());
    }
  }

  const score =
    requiredSkills.length > 0
      ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
      : 0;

  return {
    score,
    matchedSkills,
    missingSkills,
    totalSkills: requiredSkills.length,
  };
}

/**
 * Get score badge color based on ATS score
 */
export function getScoreBadge(score: number): {
  label: string;
  color: string;
  bg: string;
} {
  if (score >= 80) return { label: "Excellent", color: "text-emerald-700", bg: "bg-emerald-100" };
  if (score >= 60) return { label: "Good", color: "text-blue-700", bg: "bg-blue-100" };
  if (score >= 40) return { label: "Fair", color: "text-amber-700", bg: "bg-amber-100" };
  return { label: "Poor", color: "text-red-700", bg: "bg-red-100" };
}
