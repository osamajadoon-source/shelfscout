import { daysUntil } from "@/lib/dates";

export function formatDate(iso: string) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function DeadlineBadge({ deadline, expired }: { deadline: string; expired?: boolean }) {
  const d = daysUntil(deadline);
  let cls = "bg-slate-100 text-slate-700";
  let text: string;
  if (expired || (d !== null && d < 0)) {
    cls = "bg-slate-200 text-slate-600";
    text = "Closed";
  } else if (d === null) {
    cls = "bg-emerald-50 text-emerald-800";
    text = "Rolling deadline";
  } else if (d === 0) {
    cls = "bg-red-100 text-red-800";
    text = "Closes today";
  } else if (d <= 14) {
    cls = "bg-red-100 text-red-800";
    text = `${d} day${d === 1 ? "" : "s"} left`;
  } else if (d <= 45) {
    cls = "bg-amber-100 text-amber-900";
    text = `${d} days left`;
  } else {
    text = `Due ${formatDate(deadline)}`;
  }
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{text}</span>;
}
