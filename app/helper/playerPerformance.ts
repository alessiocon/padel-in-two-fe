import type { PlayerBookingResultDto } from "~/client/model/response/player.booking.res.dto";

const ninetyDaysInMs = 90 * 24 * 60 * 60 * 1000;

export type PlayerPerformanceWeek = {
  index: number;
  startsAt: Date;
  endsAt: Date;
  wins: number;
  losses: number;
};

export type PlayerPerformanceSummary = {
  weeks: PlayerPerformanceWeek[];
  totalWins: number;
  totalLosses: number;
};

const getWeekKey = (date: Date): string => {
  const weekStart = new Date(date);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  return `${weekStart.getFullYear()}-${weekStart.getMonth()}-${weekStart.getDate()}`;
};

export function summarizePlayerPerformance(
  bookings: readonly PlayerBookingResultDto[],
  referenceDate: Date = new Date(),
): PlayerPerformanceSummary {
  const referenceTimestamp = referenceDate.getTime();
  if (!Number.isFinite(referenceTimestamp)) return { weeks: [], totalWins: 0, totalLosses: 0 };

  const periodStartTimestamp = referenceTimestamp - ninetyDaysInMs;
  const firstWeekStart = new Date(periodStartTimestamp);
  firstWeekStart.setHours(0, 0, 0, 0);
  firstWeekStart.setDate(firstWeekStart.getDate() - ((firstWeekStart.getDay() + 6) % 7));
  if (firstWeekStart.getTime() < periodStartTimestamp) firstWeekStart.setDate(firstWeekStart.getDate() + 7);

  const weeks: PlayerPerformanceWeek[] = [];
  const weekIndices = new Map<string, number>();
  const cursor = new Date(firstWeekStart);

  while (cursor.getTime() <= referenceTimestamp) {
    const startsAt = new Date(cursor);
    const weekEnd = new Date(cursor);
    weekEnd.setDate(weekEnd.getDate() + 7);
    const endsAt = new Date(Math.min(weekEnd.getTime() - 1, referenceTimestamp));

    const index = weeks.length;
    weeks.push({ index, startsAt, endsAt, wins: 0, losses: 0 });
    weekIndices.set(getWeekKey(startsAt), index);
    cursor.setDate(cursor.getDate() + 7);
  }

  let totalWins = 0;
  let totalLosses = 0;

  for (const booking of bookings) {
    const startsAt = new Date(booking.startsAt);
    const timestamp = startsAt.getTime();
    if (!Number.isFinite(timestamp) || timestamp < periodStartTimestamp || timestamp > referenceTimestamp) continue;

    const index = weekIndices.get(getWeekKey(startsAt));
    if (index === undefined) continue;

    if (booking.won) {
      weeks[index].wins += 1;
      totalWins += 1;
    } else {
      weeks[index].losses += 1;
      totalLosses += 1;
    }
  }

  return { weeks, totalWins, totalLosses };
}