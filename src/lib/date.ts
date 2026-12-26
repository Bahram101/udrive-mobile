const RU_DATE_TIME_FORMATTER = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

/**
 * Formats an ISO date string into a Russian date/time label (e.g. "26 декабря, 20:53").
 */
export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return RU_DATE_TIME_FORMATTER.format(date);
}
