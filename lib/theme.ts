// Shared design tokens + small helpers used by every component.
// Colors/fonts match the original artifact exactly.

export const NAVY = "#14246A";
export const NAVY_DEEP = "#0E1B52";
export const GOLD = "#F2BF28";
export const BG = "#F7F8FB";
export const INK = "#1A1F36";
export const GRAY = "#6B7280";
export const BORDER = "#E7E8EF";
export const GREEN_BG = "#DFF5E8";
export const GREEN_TX = "#1D9A57";
export const PEACH_BG = "#FBEADD";
export const PEACH_TX = "#C1592F";
export const MUTE_BG = "#F1F2F6";
export const RED_TX = "#D8442C";
export const RED_BG = "#FCE9E6";

export const DEPARTMENTS = [
  "Computer Science", "Electrical Engineering", "Mechanical Engineering", "Civil Engineering",
  "Biomedical Engineering", "Physics", "Chemistry", "Biology", "Mathematics",
  "Materials Engineering", "Economics", "Business Administration",
];
export const TITLES = [
  "Professor", "Associate Professor", "Assistant Professor", "Lecturer", "Senior Lecturer",
  "Research Fellow", "Postdoctoral Researcher", "Adjunct Professor", "Other",
];
export const RESEARCH_AREAS = [
  "Machine Learning", "Artificial Intelligence", "Computer Vision", "Natural Language Processing",
  "Robotics", "Signal Processing", "Human-Computer Interaction", "Data Science", "Cybersecurity",
  "Bioinformatics", "Renewable Energy", "Materials Science", "Quantum Computing", "Climate Science",
  "Neuroscience", "Cognitive Science", "Genomics", "Applied Econometrics", "Labor Economics",
  "Molecular Biology", "Aging Research",
];

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#8B7CF6,#4F7FE0)",
  "linear-gradient(135deg,#F6A05E,#E0664F)",
  "linear-gradient(135deg,#5ED0C0,#4F8FE0)",
  "linear-gradient(135deg,#F080B0,#8B7CF6)",
];
function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < (s || "").length; i++) h = (h << 5) - h + s.charCodeAt(i);
  return h;
}
export function gradientFor(id: string) {
  return AVATAR_GRADIENTS[Math.abs(hashStr(id || "")) % AVATAR_GRADIENTS.length];
}
export function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}
export function fmtTime(ts: string | Date | null | undefined) {
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}
export function fmtDay(ts: string | Date | null | undefined) {
  if (!ts) return "";
  const d = new Date(ts);
  const today = new Date();
  const yest = new Date();
  yest.setDate(today.getDate() - 1);
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (same(d, today)) return "Today";
  if (same(d, yest)) return "Yesterday";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
