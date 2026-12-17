// 2026-12-11T08:06:24Z  ->  "11 December 2026, 1:51 pm" (in the user's own time zone)
export function formatDateTime(value) {
  if (!value) return "-";
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
