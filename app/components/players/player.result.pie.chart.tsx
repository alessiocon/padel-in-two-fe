import { useEffect, useId, useState } from "react";

type PlayerResultPieChartProps = {
  title: string;
  wins: number;
  losses: number;
};

const circumference = 2 * Math.PI * 42;
const animationDuration = 900;
const numberFormatter = new Intl.NumberFormat("it-IT");

export function PlayerResultPieChart({ title, wins, losses }: PlayerResultPieChartProps): React.JSX.Element {
  const titleId = useId();
  const descriptionId = useId();
  const safeWins = Number.isFinite(wins) ? Math.max(0, wins) : 0;
  const safeLosses = Number.isFinite(losses) ? Math.max(0, losses) : 0;
  const total = safeWins + safeLosses;
  const winsLength = total === 0 ? 0 : (safeWins / total) * circumference;
  const lossesLength = total === 0 ? 0 : (safeLosses / total) * circumference;
  const targetKey = `${safeWins}:${safeLosses}`;
  const [animation, setAnimation] = useState({ key: "", progress: 0 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAnimation({ key: targetKey, progress: 1 });
      return;
    }

    const startedAt = performance.now();
    let frameId = 0;

    const animate = (now: number) => {
      const linearProgress = Math.min((now - startedAt) / animationDuration, 1);
      const progress = 1 - Math.pow(1 - linearProgress, 3);
      setAnimation({ key: targetKey, progress });

      if (linearProgress < 1) frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [targetKey]);

  const progress = animation.key === targetKey ? animation.progress : 0;
  const animatedWinsLength = winsLength * progress;
  const animatedLossesLength = lossesLength * progress;
  const displayedWins = Math.round(safeWins * progress);
  const displayedLosses = Math.round(safeLosses * progress);
  const displayedTotal = displayedWins + displayedLosses;

  return (
    <section aria-labelledby={titleId} className="flex min-w-0 flex-col items-center gap-4 border border-border bg-card p-4">
      <h3 id={titleId} className="text-base font-semibold">{title}</h3>
      <div className="relative size-36">
        <svg
          className="size-full -rotate-90"
          viewBox="0 0 100 100"
          role="img"
          aria-labelledby={`${titleId} ${descriptionId}`}
        >
          <desc id={descriptionId}>
            {`${numberFormatter.format(safeWins)} ${title.toLowerCase()} vinti e ${numberFormatter.format(safeLosses)} persi`}
          </desc>
          <circle cx="50" cy="50" r="42" fill="none" className="stroke-muted" strokeWidth="16" />
          {animatedWinsLength > 0 && (
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              className="stroke-primary"
              strokeWidth="16"
              strokeDasharray={`${animatedWinsLength} ${circumference - animatedWinsLength}`}
            />
          )}
          {animatedLossesLength > 0 && (
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              className="stroke-destructive"
              strokeWidth="16"
              strokeDasharray={`${animatedLossesLength} ${circumference - animatedLossesLength}`}
              strokeDashoffset={-animatedWinsLength}
            />
          )}
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold tabular-nums" aria-hidden="true">
          {numberFormatter.format(displayedTotal)}
        </span>
      </div>
      <dl className="grid w-full grid-cols-2 gap-3 text-sm">
        <div className="flex items-center justify-center gap-2 text-primary">
          <dt className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="size-2 bg-primary" />
            Vinti
          </dt>
          <dd className="font-semibold tabular-nums">{numberFormatter.format(displayedWins)}</dd>
        </div>
        <div className="flex items-center justify-center gap-2 text-destructive">
          <dt className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="size-2 bg-destructive" />
            Persi
          </dt>
          <dd className="font-semibold tabular-nums">{numberFormatter.format(displayedLosses)}</dd>
        </div>
      </dl>
    </section>
  );
}