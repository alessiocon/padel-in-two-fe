import type { OpeningHoursRuleResponseDto } from "~/client/model/response/opening-hours-rules.res.dto";

function parseTime(value: string): number | null {
  const [hours, minutes] = value.split(":").map(Number);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  return hours * 60 + minutes;
}

function formatTime(totalMinutes: number): string {
  const minutesOfDay = totalMinutes % (24 * 60);
  const hours = Math.floor(minutesOfDay / 60);
  const minutes = minutesOfDay % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function formatDefaultOpeningHours(
  rules: OpeningHoursRuleResponseDto[] | null | undefined
): string {
  if (!rules?.length) return "Nessun orario";

  const defaultRules = rules.filter((rule) => rule.priority === 0);
  if (!defaultRules.length) return "Orari personalizzati";

  const ranges = defaultRules.flatMap((rule) => {
    const opening = parseTime(rule.openingTime);
    const closing = parseTime(rule.closingTime);
    if (opening === null || closing === null) return [];
    return [{ opening, closing: closing <= opening ? closing + 24 * 60 : closing }];
  });
  if (!ranges.length) return "Orari personalizzati";

  const opening = Math.min(...ranges.map((range) => range.opening));
  const closing = Math.max(...ranges.map((range) => range.closing));

  return `${formatTime(opening)} - ${formatTime(closing)}`;
}
