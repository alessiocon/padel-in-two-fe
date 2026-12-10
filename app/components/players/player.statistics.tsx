import { useEffect, useState, type ReactNode } from "react";
import { cn } from "~/lib/utils";

const animationDuration = 1100;
const numberFormatters = {
  0: new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0 }),
  1: new Intl.NumberFormat("it-IT", { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
  decimal: new Intl.NumberFormat("it-IT", { maximumFractionDigits: 2 }),
};

export type PlayerStatistic = {
  label: string;
  value?: number | string;
  detail?: string;
  valueClassName?: string;
  precision?: 0 | 1 | "decimal";
};

type PlayerStatisticsProps = {
  heading: ReactNode;
  statistics: readonly PlayerStatistic[];
  isLoading: boolean;
};

const getNumericValue = (value: number | string | undefined): number => {
  const parsedValue = typeof value === "number" ? value : Number(value?.trim().replace(",", "."));
  return Number.isFinite(parsedValue) ? Math.max(0, parsedValue) : 0;
};

export function PlayerStatistics({ heading, statistics, isLoading }: PlayerStatisticsProps) {
  const targets = statistics.map(({ value, precision = 0 }) => ({
    value: getNumericValue(value),
    precision,
  }));
  const animationKey = JSON.stringify(targets);
  const [animation, setAnimation] = useState({ key: "", values: [] as number[] });

  useEffect(() => {
    const values = JSON.parse(animationKey) as typeof targets;
    const targetValues = values.map(({ value }) => value);

    if (isLoading) {
      setAnimation({ key: animationKey, values: targetValues });
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAnimation({ key: animationKey, values: targetValues });
      return;
    }

    const startedAt = performance.now();
    let frameId = 0;

    const animate = (now: number) => {
      const linearProgress = Math.min((now - startedAt) / animationDuration, 1);
      const progress = 1 - Math.pow(1 - linearProgress, 3);

      setAnimation({
        key: animationKey,
        values: values.map(({ value, precision }) => {
          if (precision === "decimal") return Math.max(0, Math.round(value * progress * 100) / 100);
          const factor = 10 ** precision;
          return Math.max(0, Math.round(value * progress * factor) / factor);
        }),
      });

      if (linearProgress < 1) frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [animationKey, isLoading]);

  const displayedValues = isLoading || animation.key !== animationKey
    ? targets.map(() => 0)
    : animation.values;

  return (
    <section aria-label="Statistiche giocatore" aria-busy={isLoading} className="min-w-0 border border-border bg-card p-4 text-card-foreground sm:p-6">
      <h2 className="mb-4 flex min-h-8 items-center gap-2 border-b border-border pb-2 text-lg font-semibold">
        {heading}
      </h2>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
        {statistics.map((statistic, index) => (
          <div key={statistic.label} className="flex min-w-0 flex-col items-center gap-1 text-center">
            <dt className="flex min-h-8 items-center text-xs text-muted-foreground">{statistic.label}</dt>
            <dd className={cn("flex h-8 items-center text-2xl font-bold tabular-nums", statistic.valueClassName)}>
              {numberFormatters[statistic.precision ?? 0].format(displayedValues[index] ?? 0)}
            </dd>
            {statistic.detail && <span className="min-h-4 text-xs text-muted-foreground">{statistic.detail}</span>}
          </div>
        ))}
      </dl>
    </section>
  );
}