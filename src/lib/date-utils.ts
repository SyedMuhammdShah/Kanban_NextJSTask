/**
 * Formats a date relative to current time:
 * - "<N> secs ago" for < 60 seconds
 * - "<N> mins ago" for < 60 minutes
 * - "<N> hours ago" for < 24 hours
 * - Short date string (e.g. "Jul 22, 2026") when 24 hours or more have passed.
 */
export function formatRelativeTime(dateInput: Date | string | number): string {
  if (!dateInput) return "";

  const past = new Date(dateInput).getTime();
  if (isNaN(past)) return "";

  const now = Date.now();
  const diffInSeconds = Math.max(0, Math.floor((now - past) / 1000));

  if (diffInSeconds < 60) {
    const sec = Math.max(1, diffInSeconds);
    return `${sec} ${sec === 1 ? "sec" : "secs"} ago`;
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} ${diffInMinutes === 1 ? "min" : "mins"} ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} ${diffInHours === 1 ? "hour" : "hours"} ago`;
  }

  // More than 24 hours (1 day or more) -> Show creation date
  return new Date(past).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
