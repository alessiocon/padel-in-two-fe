import { useContext, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { apiClient } from "~/client/apiClient";
import type { PlayerDetailResDto } from "~/client/model/response/player.detail.res.dto";
import type { PlayerBookingResultDto } from "~/client/model/response/player.booking.res.dto";
import { AuthContext } from "~/store/context";
import { Button } from "../ui/button";
import { PLAYER_LEVELS } from "../ui/level-select";
import { DataTable, type DataTableColumn } from "../ui/data-table";
import { PlayerStatistics, type PlayerStatistic } from "./player.statistics";
import { PlayerWeeklyPerformance } from "./player.weekly.performance";
import { PlayerResultPieChart } from "./player.result.pie.chart";
import { PlayerLevelHistoryChart } from "./player.level.history.chart";
import { PlayerLevelComparison } from "./player.level.comparison";

type PlayerDetailsState =
  | { status: "loading" }
  | { status: "success"; player: PlayerDetailResDto }
  | { status: "error"; message: string };

const bookingDateFormatter = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "medium",
  timeStyle: "short",
});
const compareRecentBookings = (first: PlayerBookingResultDto, second: PlayerBookingResultDto) =>
  new Date(second.startsAt).getTime() - new Date(first.startsAt).getTime();

export function PlayerDetails() {
  const [auth] = useContext(AuthContext);
  const [state, setState] = useState<PlayerDetailsState>({ status: "loading" });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!auth.auth || !auth.playerId) return;

    let isActive = true;
    setState({ status: "loading" });

    async function fetchDetails() {
      try {
        const response = await apiClient.getPlayerDetails();
        if (!isActive) return;

        if (!response.IsSuccess || !response.Data) {
          setState({ status: "error", message: response.Error?.message ?? "Impossibile caricare i dettagli del giocatore." });
          return;
        }

        setState({ status: "success", player: response.Data });
      } catch {
        if (isActive) setState({ status: "error", message: "Impossibile caricare i dettagli del giocatore." });
      }
    }

    void fetchDetails();
    return () => {
      isActive = false;
    };
  }, [auth.auth, auth.playerId, auth.sub, retryCount]);

  if (!auth.auth || !auth.playerId) return null;

  if (state.status === "error") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 border border-border bg-card p-6">
        <p role="alert" className="min-w-0 break-words text-sm text-destructive">{state.message}</p>
        <Button type="button" variant="outline" size="sm" onClick={() => setRetryCount((current) => current + 1)}>
          <RefreshCw aria-hidden="true" /> Riprova
        </Button>
      </div>
    );
  }

  const player = state.status === "success" ? state.player : null;
  const levelLabel = PLAYER_LEVELS.find((level) => level.value === player?.level)?.label;
  const statistics: PlayerStatistic[] = [
    { label: "Livello", value: player?.level, detail: levelLabel, precision: "decimal" },
    { label: "Partite giocate", value: player?.matchesPlayed },
    { label: "Vittorie", value: player?.wins, valueClassName: "text-primary" },
    { label: "Sconfitte", value: player?.losses, valueClassName: "text-muted-foreground" },
    { label: "Affidabilità", value: player?.reliabilityScore, precision: 1 },
  ];
  const bookings = player?.bookings ?? [];

  return (
    <div className="min-w-0 space-y-6" aria-busy={state.status === "loading"}>
      <PlayerStatistics heading="Statistiche" statistics={statistics} isLoading={state.status === "loading"} />

      <PlayerLevelComparison
        history={player?.levelHistory ?? []}
        currentLevel={player?.level}
        isLoading={state.status === "loading"}
      />

      <PlayerLevelHistoryChart history={player?.levelHistory ?? []} isLoading={state.status === "loading"} />

      <section aria-label="Set e game vinti e persi" className="min-w-0">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <PlayerResultPieChart title="Set totali" wins={player?.setsWon ?? 0} losses={player?.setsLost ?? 0} />
          <PlayerResultPieChart title="Game totali" wins={player?.gamesWon ?? 0} losses={player?.gamesLost ?? 0} />
        </div>
      </section>

      <PlayerWeeklyPerformance bookings={bookings} isLoading={state.status === "loading"} />

      {state.status === "loading" && <span className="sr-only" role="status">Caricamento dettagli giocatore...</span>}
    </div>
  );
}