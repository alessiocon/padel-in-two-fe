import type { PlayerLevelHistoryDto } from "~/client/model/response/player.level.history.dto";
import { summarizePlayerLevelComparison } from "~/helper/playerLevelHistory";
import { Skeleton } from "../ui/skeleton";

type PlayerLevelComparisonProps = {
  history: readonly PlayerLevelHistoryDto[];
  currentLevel: number | string | undefined;
  isLoading: boolean;
};

const levelFormatter = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 2 });
const percentageFormatter = new Intl.NumberFormat("it-IT", {
  maximumFractionDigits: 1,
  signDisplay: "always",
});
const weekDateFormatter = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "short",
});

export function PlayerLevelComparison({ history, currentLevel, isLoading }: PlayerLevelComparisonProps): React.JSX.Element {
  const comparison = summarizePlayerLevelComparison(history, currentLevel);
  const currentLevelClassName = comparison.currentLevel >= comparison.previousWeekMaximum
    ? "text-primary"
    : "text-secondary";
  const percentageClassName = comparison.percentageChange === null || comparison.percentageChange === 0
    ? "text-muted-foreground"
    : comparison.percentageChange > 0
      ? "text-primary"
      : "text-secondary";

  return (
    <section aria-label="Confronto del livello settimanale" aria-busy={isLoading} className="min-w-0 border border-border bg-card text-card-foreground">
  
      <div className="grid grid-cols-2 divide-x divide-border">
        <div
          role="group"
          aria-label={`Massimo livello settimana precedente, ${weekDateFormatter.format(comparison.previousWeekStart)} - ${weekDateFormatter.format(comparison.previousWeekEnd)}`}
          className="flex min-w-0 flex-col items-center justify-center gap-1 p-4 sm:p-6"
        >
            <span className="text-xs text-muted-foreground">
                {weekDateFormatter.format(comparison.previousWeekStart)} - {weekDateFormatter.format(comparison.previousWeekEnd)}
            </span>
            {isLoading ? <Skeleton className="h-9 w-20" /> : (
                <div className="flex items-baseline gap-1">
                <strong className="text-3xl font-bold tabular-nums">{levelFormatter.format(comparison.previousWeekMaximum)}</strong>
                <span className="text-xs text-muted-foreground">Liv.</span>
                </div>
            )}
        </div>
        <div
          role="group"
          aria-label={`Livello attuale, ${weekDateFormatter.format(comparison.currentWeekStart)} - ${weekDateFormatter.format(comparison.currentWeekEnd)}`}
          className="flex min-w-0 flex-col items-center justify-center gap-1 p-4 sm:p-6"
        >
            <span className="text-xs text-muted-foreground">
                {weekDateFormatter.format(comparison.currentWeekStart)} - {weekDateFormatter.format(comparison.currentWeekEnd)}
            </span>
            {isLoading ? <Skeleton className="h-9 w-20" /> : (
                <div className="flex items-baseline gap-1">
                <strong className={`text-3xl font-bold tabular-nums ${currentLevelClassName}`}>
                    {levelFormatter.format(comparison.currentLevel)}
                </strong>
                <span className="text-xs text-muted-foreground">Liv.</span>
                </div>
            )}
        </div>
      </div>
      <footer aria-label="Percentuale di discostamento" className="flex justify-center border-t border-border px-4 py-3 sm:px-6">
        {isLoading ? (
          <Skeleton className="h-6 w-24" />
        ) : (
          <span className={`font-semibold tabular-nums ${percentageClassName}`} aria-label="Percentuale di discostamento rispetto al livello passato">
            {comparison.percentageChange === null ? "N/D" : `${percentageFormatter.format(comparison.percentageChange)}%`}
          </span>
        )}
      </footer>
    </section>
  );
}
