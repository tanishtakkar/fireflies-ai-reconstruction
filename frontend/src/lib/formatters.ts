export function formatMs(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const totalSec = Math.floor(safe / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function formatDurationBadge(durationMs: number): string {
  if (durationMs <= 0) return "—";
  const mins = Math.max(1, Math.round(durationMs / 60_000));
  return `${mins} min${mins === 1 ? "" : "s"}`;
}

export function formatMeetingDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatMeetingTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function speakerInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

const SPEAKER_BADGE_COLORS = [
  "bg-violet-500/25 text-violet-200 border-violet-500/40",
  "bg-pink-500/25 text-pink-200 border-pink-500/40",
  "bg-emerald-500/25 text-emerald-200 border-emerald-500/40",
  "bg-sky-500/25 text-sky-200 border-sky-500/40",
  "bg-amber-500/25 text-amber-200 border-amber-500/40",
  "bg-indigo-500/25 text-indigo-200 border-indigo-500/40",
];

export function speakerBadgeClass(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash + name.charCodeAt(i)) % SPEAKER_BADGE_COLORS.length;
  }
  return SPEAKER_BADGE_COLORS[hash] ?? SPEAKER_BADGE_COLORS[0]!;
}

/**
 * Safely splits text around case-insensitive search matches without dangerouslySetInnerHTML.
 */
export function splitHighlightTokens(text: string, query: string): { text: string; match: boolean }[] {
  const q = query.trim();
  if (!q) return [{ text, match: false }];
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => ({
      text: part,
      match: part.toLowerCase() === q.toLowerCase(),
    }));
}
