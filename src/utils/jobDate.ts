export const CAMBODIA_TIME_ZONE = "Asia/Phnom_Penh";

export function getLocalDateInputValue(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CAMBODIA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function formatJobDate(date?: string): string {
  if (!date) return "";

  // Date-only values represent Cambodia calendar dates, not UTC instants.
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(date);
  const parsedDate = new Date(dateOnly ? `${date}T00:00:00+07:00` : date);
  if (Number.isNaN(parsedDate.getTime())) return date;

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: CAMBODIA_TIME_ZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(parsedDate);
}

export function formatCambodiaDateTime(date: string): string {
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return date;

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: CAMBODIA_TIME_ZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(parsedDate);
}
