import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PlayerLevelHistoryDto } from "~/client/model/response/player.level.history.dto";
import {
  createPlayerLevelHistorySeries,
  type PlayerLevelHistoryRange,
} from "~/helper/playerLevelHistory";
import { Button } from "../ui/button";
import { PLAYER_LEVELS } from "../ui/level-select";
import { Skeleton } from "../ui/skeleton";

type PlayerLevelHistoryChartProps = {
  history: readonly PlayerLevelHistoryDto[];
  isLoading: boolean;
};

const ranges: PlayerLevelHistoryRange[] = [7, 30, 60, 90];
const dateFormatter = new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "short" });
const fullDateFormatter = new Intl.DateTimeFormat("it-IT", { dateStyle: "long" });
const levelFormatter = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 20 });
const levelValues = PLAYER_LEVELS.map(({ value }) => value);
const chartLevelValues = [0, ...levelValues];

export function PlayerLevelHistoryChart({ history, isLoading }: PlayerLevelHistoryChartProps): React.JSX.Element {
  const [selectedRange, setSelectedRange] = useState<PlayerLevelHistoryRange>(90);
  const series = createPlayerLevelHistorySeries(history, selectedRange, chartLevelValues);
  const ticks = series
    .filter((_, index) => index % Math.ceil(selectedRange / 6) === 0 || index === series.length - 1)
    .map(({ timestamp }) => timestamp);

  return (
    <section aria-label="Storico del livello giocatore" aria-busy={isLoading} className="min-w-0 border border-border bg-card p-4 text-card-foreground sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4 border-b border-border pb-3">
        <div>
          <h2 className="text-lg font-semibold">Storico livello</h2>
          <p className="mt-1 text-sm text-muted-foreground">Evoluzione giornaliera del livello</p>
        </div>
        <div className="flex shrink-0 gap-1" role="group" aria-label="Intervallo storico livello">
          {ranges.map((range) => (
            <Button
              key={range}
              type="button"
              size="sm"
              variant={selectedRange === range ? "default" : "outline"}
              aria-pressed={selectedRange === range}
              onClick={() => setSelectedRange(range)}
            >
              {range} gg
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="h-64 min-w-0" role="img" aria-label={`Grafico del livello negli ultimi ${selectedRange} giorni`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 12, right: 12, bottom: 4, left: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis
                dataKey="timestamp"
                type="number"
                scale="time"
                domain={["dataMin", "dataMax"]}
                ticks={ticks}
                tickFormatter={(value: number) => dateFormatter.format(new Date(value))}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
                minTickGap={8}
              />
              <YAxis
                domain={[chartLevelValues[0], chartLevelValues[chartLevelValues.length - 1]]}
                ticks={chartLevelValues}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={28}
              />
              <Tooltip
                labelFormatter={(value) => fullDateFormatter.format(new Date(Number(value)))}
                formatter={(value) => {
                  const levelValue = Number(value);
                  const level = PLAYER_LEVELS.find(({ value: option }) => option === levelValue);
                  const formattedLevel = levelFormatter.format(levelValue);
                  return [level ? `${formattedLevel} - ${level.label}` : `${formattedLevel} - Livello`, "Livello"];
                }}
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  border: "1px solid var(--border)",
                  color: "var(--popover-foreground)",
                  borderRadius: 0,
                }}
                cursor={{ stroke: "var(--muted-foreground)", strokeDasharray: "3 3" }}
              />
              <Area
                type="stepAfter"
                dataKey="level"
                name="Livello"
                stroke="var(--primary)"
                strokeWidth={2}
                fill="var(--primary)"
                fillOpacity={0.18}
                connectNulls={false}
                isAnimationActive
                animationDuration={700}
                activeDot={{ r: 4, fill: "var(--primary)", stroke: "var(--background)" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
