import { useEffect, useRef, useState } from "react";
import type { PlayerBookingResultDto } from "~/client/model/response/player.booking.res.dto";
import { summarizePlayerPerformance, type PlayerPerformanceWeek } from "~/helper/playerPerformance";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";

type PlayerWeeklyPerformanceProps = {
  bookings: readonly PlayerBookingResultDto[];
  isLoading: boolean;
};

const weekLabelFormatter = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short" });
const accessibleDateFormatter = new Intl.DateTimeFormat("it-IT", { dateStyle: "long" });

const getWeekRangeLabel = (week: PlayerPerformanceWeek): string =>
  `${weekLabelFormatter.format(week.startsAt)} – ${weekLabelFormatter.format(week.endsAt)}`;

const getWeekAccessibleLabel = (week: PlayerPerformanceWeek): string =>
  `Dal ${accessibleDateFormatter.format(week.startsAt)} al ${accessibleDateFormatter.format(week.endsAt)}`;

type WeeklyResultBarProps = {
  week: PlayerPerformanceWeek;
  maxMatches: number;
};

function WeeklyResultBar({ week, maxMatches }: WeeklyResultBarProps): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const matches = week.wins + week.losses;
  const winsHeight = `${(week.wins / maxMatches) * 100}%`;
  const lossesHeight = `${(week.losses / maxMatches) * 100}%`;
  const accessibleLabel = `${getWeekAccessibleLabel(week)}: ${week.wins} ${week.wins === 1 ? "vittoria" : "vittorie"}, ${week.losses} ${week.losses === 1 ? "sconfitta" : "sconfitte"}`;

  return (
    <li className="flex w-[76px] shrink-0 flex-col items-center gap-2">
      <Tooltip open={isOpen} onOpenChange={(open) => setIsOpen(open)}>
        <TooltipTrigger
          aria-label={accessibleLabel}
          closeOnClick={false}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
          onClick={() => setIsOpen(true)}
          className="flex h-24 w-full items-end justify-center border-b border-border px-1"
        >
          <span className="flex h-20 w-full max-w-7 flex-col justify-end overflow-hidden bg-muted/50">
            {week.losses > 0 && <span className="block w-full bg-secondary" style={{ height: lossesHeight }} />}
            {week.wins > 0 && <span className="block w-full bg-primary" style={{ height: winsHeight }} />}
            {matches === 0 && <span className="block h-px w-full bg-border" />}
          </span>
        </TooltipTrigger>
        <TooltipContent className="grid gap-1 text-center">
          <strong>{getWeekRangeLabel(week)}</strong>
          <span className="text-primary">{week.wins} {week.wins === 1 ? "vittoria" : "vittorie"}</span>
          <span className="text-secondary">{week.losses} {week.losses === 1 ? "sconfitta" : "sconfitte"}</span>
        </TooltipContent>
      </Tooltip>
      <span className="whitespace-nowrap text-[10px] tabular-nums text-muted-foreground" aria-hidden="true">
        {getWeekRangeLabel(week)}
      </span>
    </li>
  );
}

export function PlayerWeeklyPerformance({ bookings, isLoading }: PlayerWeeklyPerformanceProps): React.JSX.Element {
  const performance = summarizePlayerPerformance(bookings);
  const maxMatchesInWeek = Math.max(1, ...performance.weeks.map((week) => week.wins + week.losses));
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const weekCount = performance.weeks.length;

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    const scrollToLatest = () => {
      scrollContainer.scrollLeft = scrollContainer.scrollWidth;
    };

    scrollToLatest();
    const resizeObserver = new ResizeObserver(scrollToLatest);
    resizeObserver.observe(scrollContainer);
    return () => resizeObserver.disconnect();
  }, [weekCount]);

  return (
    <section
      aria-label="Andamento settimanale degli ultimi 90 giorni"
      aria-busy={isLoading}
      className="min-w-0 border border-border bg-card p-4 text-card-foreground sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-3">
        <h2 className="text-lg font-semibold">Andamento settimanale</h2>
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm" aria-label="Totali del periodo">
          <span className="inline-flex items-center gap-2 text-primary">
            <span aria-hidden="true" className="size-2 bg-primary" />
            Vittorie <strong className="tabular-nums">{performance.totalWins}</strong>
          </span>
          <span className="inline-flex items-center gap-2 text-secondary">
            <span aria-hidden="true" className="size-2 bg-secondary" />
            Sconfitte <strong className="tabular-nums">{performance.totalLosses}</strong>
          </span>
        </div>
      </div>

      <TooltipProvider delay={250}>
        <div ref={scrollContainerRef} className="overflow-x-auto pt-4">
          <ol className="flex w-max min-w-full items-end gap-2 pb-2" aria-label="Risultati partita per settimana">
            {performance.weeks.map((week) => (
              <WeeklyResultBar key={week.startsAt.toISOString()} week={week} maxMatches={maxMatchesInWeek} />
            ))}
          </ol>
        </div>
      </TooltipProvider>
    </section>
  );
}