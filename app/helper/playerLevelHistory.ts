import type { PlayerLevelHistoryDto } from "~/client/model/response/player.level.history.dto";

export type PlayerLevelHistoryRange = 7 | 30 | 60 | 90;

export type PlayerLevelHistoryPoint = {
  timestamp: number;
  level: number;
};

type LevelChange = {
  timestamp: number;
  dayTimestamp: number;
  level: number;
};

export type PlayerLevelComparison = {
  previousWeekMaximum: number;
  currentLevel: number;
  percentageChange: number | null;
  previousWeekStart: Date;
  previousWeekEnd: Date;
  currentWeekStart: Date;
  currentWeekEnd: Date;
};

const parseLevel = (value: number | string | undefined): number | null => {
  const parsedValue = typeof value === "number" ? value : Number(value?.trim().replace(",", "."));
  return Number.isFinite(parsedValue) && parsedValue >= 0 && parsedValue <= 7 ? parsedValue : null;
};

const getLevelChanges = (history: readonly PlayerLevelHistoryDto[], minimumLevel: number, maximumLevel: number): LevelChange[] =>
  history.flatMap((entry): LevelChange[] => {
    const timestamp = new Date(entry.date).getTime();
    const level = parseLevel(entry.level);
    if (!Number.isFinite(timestamp) || level === null || level < minimumLevel || level > maximumLevel) return [];

    const day = new Date(timestamp);
    day.setHours(0, 0, 0, 0);
    return [{ timestamp, dayTimestamp: day.getTime(), level }];
  }).sort((first, second) => first.timestamp - second.timestamp);

export function createPlayerLevelHistorySeries(
  history: readonly PlayerLevelHistoryDto[],
  days: PlayerLevelHistoryRange,
  levelScale: readonly number[],
  referenceDate: Date = new Date(),
): PlayerLevelHistoryPoint[] {
  const minimumLevel = levelScale.length > 0 ? Math.min(...levelScale) : 0;
  const maximumLevel = levelScale.length > 0 ? Math.max(...levelScale) : 7;
  const endDate = new Date(referenceDate);
  endDate.setHours(0, 0, 0, 0);
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - days + 1);

  const levelChanges = getLevelChanges(history, minimumLevel, maximumLevel);

  let changeIndex = 0;
  let currentLevel = minimumLevel <= 1 && maximumLevel >= 1 ? 1 : minimumLevel;
  while (changeIndex < levelChanges.length && levelChanges[changeIndex].dayTimestamp < startDate.getTime()) {
    currentLevel = levelChanges[changeIndex].level;
    changeIndex += 1;
  }

  const series: PlayerLevelHistoryPoint[] = [];
  for (let dayOffset = 0; dayOffset < days; dayOffset += 1) {
    const day = new Date(startDate);
    day.setDate(startDate.getDate() + dayOffset);
    const dayTimestamp = day.getTime();

    while (changeIndex < levelChanges.length && levelChanges[changeIndex].dayTimestamp <= dayTimestamp) {
      currentLevel = levelChanges[changeIndex].level;
      changeIndex += 1;
    }

    series.push({ timestamp: dayTimestamp, level: currentLevel });
  }

  return series;
}

export function summarizePlayerLevelComparison(
  history: readonly PlayerLevelHistoryDto[],
  currentLevelValue: number | string | undefined,
  referenceDate: Date = new Date(),
): PlayerLevelComparison {
  const referenceTimestamp = referenceDate.getTime();
  const currentWeekStart = new Date(referenceDate);
  currentWeekStart.setHours(0, 0, 0, 0);
  currentWeekStart.setDate(currentWeekStart.getDate() - ((currentWeekStart.getDay() + 6) % 7));
  const currentWeekEnd = new Date(currentWeekStart);
  currentWeekEnd.setDate(currentWeekEnd.getDate() + 6);
  const previousWeekStart = new Date(currentWeekStart);
  previousWeekStart.setDate(previousWeekStart.getDate() - 7);
  const previousWeekEnd = new Date(currentWeekStart);
  previousWeekEnd.setDate(previousWeekEnd.getDate() - 1);

  const changes = getLevelChanges(history, 0, 7);
  let levelAtPreviousWeekStart = 1;
  let currentLevelFromHistory = 1;

  for (const change of changes) {
    if (change.dayTimestamp < previousWeekStart.getTime()) levelAtPreviousWeekStart = change.level;
    if (change.timestamp <= referenceTimestamp) currentLevelFromHistory = change.level;
  }

  let previousWeekMaximum = levelAtPreviousWeekStart;
  for (const change of changes) {
    if (change.dayTimestamp >= previousWeekStart.getTime() && change.dayTimestamp < currentWeekStart.getTime()) {
      previousWeekMaximum = Math.max(previousWeekMaximum, change.level);
    }
  }

  const currentLevel = parseLevel(currentLevelValue) ?? currentLevelFromHistory;
  const percentageChange = previousWeekMaximum === 0
    ? (currentLevel === 0 ? 0 : null)
    : ((currentLevel - previousWeekMaximum) / previousWeekMaximum) * 100;

  return {
    previousWeekMaximum,
    currentLevel,
    percentageChange,
    previousWeekStart,
    previousWeekEnd,
    currentWeekStart,
    currentWeekEnd,
  };
}