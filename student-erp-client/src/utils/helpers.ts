import type { LetterGrade, AttendanceSummary, BadgeVariant, NoticePriority, StudentStatus } from '@/types';

// ─── String helpers ───────────────────────────────────────────────────────────

/** Returns uppercase initials from a full name. e.g. "Aarav Shah" → "AS" */
export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase())
    .slice(0, 2)
    .join('');
}

/** Capitalises the first letter of a string */
export function capitalise(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// ─── Grade helpers ────────────────────────────────────────────────────────────

const GRADE_POINTS: Record<LetterGrade, number> = {
  'A+': 10,
  A:   9,
  'B+': 8,
  B:   7,
  'C+': 6,
  C:   5,
  D:   4,
  F:   0,
};

/** Converts a letter grade to grade points (0–10) */
export function gradeToPoints(grade: LetterGrade): number {
  return GRADE_POINTS[grade] ?? 0;
}

/** Computes GPA from an array of letter grades */
export function computeGPA(grades: LetterGrade[]): number {
  if (!grades.length) return 0;
  const total = grades.reduce((sum, g) => sum + gradeToPoints(g), 0);
  return parseFloat((total / grades.length).toFixed(2));
}

/** Returns the percentage fill width for a grade bar (0–100) */
export function gradeBarPercent(grade: LetterGrade): number {
  return Math.round((gradeToPoints(grade) / 10) * 100);
}

// ─── Attendance helpers ───────────────────────────────────────────────────────

/** Returns attendance percentage from a summary object */
export function attendancePercent(summary: AttendanceSummary): number {
  if (!summary.total) return 0;
  return Math.round((summary.present / summary.total) * 100);
}

/**
 * Classifies attendance percentage into a badge variant.
 * ≥75 → success, ≥60 → warning, <60 → danger
 */
export function classifyAttendance(pct: number): BadgeVariant {
  if (pct >= 75) return 'success';
  if (pct >= 60) return 'warning';
  return 'danger';
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

/** Formats an ISO date string to "Mar 13, 2026" */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/** Returns today's date as "YYYY-MM-DD" (for date inputs) */
export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

// ─── Badge variant maps ───────────────────────────────────────────────────────

export function priorityVariant(p: NoticePriority): BadgeVariant {
  const map: Record<NoticePriority, BadgeVariant> = {
    High:   'danger',
    Medium: 'warning',
    Low:    'success',
  };
  return map[p];
}

export function statusVariant(s: StudentStatus): BadgeVariant {
  return s === 'Active' ? 'success' : 'warning';
}

// ─── Avatar colour cycling ────────────────────────────────────────────────────

const AVATAR_COLOURS = ['info', 'success', 'warning', 'danger'] as const;
type AvatarColour = (typeof AVATAR_COLOURS)[number];

export function avatarColour(index: number): AvatarColour {
  return AVATAR_COLOURS[index % AVATAR_COLOURS.length];
}

// ─── Local storage helpers ────────────────────────────────────────────────────

export const storage = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  set<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove(key: string): void {
    localStorage.removeItem(key);
  },
};
