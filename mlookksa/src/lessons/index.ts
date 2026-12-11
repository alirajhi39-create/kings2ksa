import hajj from "./hajj";
import kings from "./kings";
import type { Lesson } from "./types";

const ALL: Lesson[] = [hajj, kings];
/** Build-time lock: set VITE_LESSON=kings on Vercel to publish ONLY that lesson. */
const ONLY = (import.meta.env.VITE_LESSON ?? "").trim();
export const LESSONS: Lesson[] = ONLY ? ALL.filter((l) => l.id === ONLY) : ALL;

/** Active lesson: locked lesson, or ?lesson=kings in the URL (default = hajj, so the old link keeps working) */
function pick(): Lesson {
  if (LESSONS.length === 1) return LESSONS[0];
  const q = new URLSearchParams(window.location.search).get("lesson");
  return LESSONS.find((l) => l.id === q) ?? hajj;
}
export const ACTIVE: Lesson = pick();

/** Per-lesson storage keys. The Hajj lesson keeps its original keys (no data loss). */
export const lsKey = (base: string) => (ACTIVE.id === "hajj" ? base : base.replace(/^hajj/, ACTIVE.id));
export const lessonUrl = (id: string) => `${location.origin}${location.pathname}${id === "hajj" || LESSONS.length === 1 ? "" : `?lesson=${id}`}`;
