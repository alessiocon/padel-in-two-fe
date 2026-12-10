import { useContext, useEffect, useState } from "react";
import { Activity, ArrowRight, RefreshCw } from "lucide-react";
import { Link } from "react-router";
import { apiClient } from "~/client/apiClient";
import type { PlayerQuickResDto } from "~/client/model/response/player.quick.res.dto";
import { AuthContext } from "~/store/context";
import { Button, buttonVariants } from "../ui/button";
import { PLAYER_LEVELS } from "../ui/level-select";
import { PlayerStatistics, type PlayerStatistic } from "./player.statistics";

type PlayerState =
  | { status: "loading" }
  | { status: "success"; player: PlayerQuickResDto }
  | { status: "error"; message: string };

export function PlayerQuick() {
  const [auth] = useContext(AuthContext);
  const [state, setState] = useState<PlayerState>({ status: "loading" });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!auth.auth || !auth.playerId) return;

    let isActive = true;
    setState({ status: "loading" });

    async function fetchPlayer() {
      try {
        const response = await apiClient.getPlayerQuick();
        if (!isActive) return;

        if (!response.IsSuccess || !response.Data) {
          setState({
            status: "error",
            message: response.Error?.message ?? "Impossibile caricare i dati del giocatore.",
          });
          return;
        }

        setState({ status: "success", player: response.Data });
      } catch {
        if (isActive) {
          setState({ status: "error", message: "Impossibile caricare i dati del giocatore." });
        }
      }
    }

    void fetchPlayer();
    return () => {
      isActive = false;
    };
  }, [auth.auth, auth.playerId, auth.sub, retryCount]);

  if (!auth.auth || !auth.playerId) return null;

  const player = state.status === "success" ? state.player : null;
  const levelLabel = PLAYER_LEVELS.find((level) => level.value === player?.level)?.label;
  const statistics: PlayerStatistic[] = [
    { label: "Livello", value: player?.level, detail: levelLabel, valueClassName: "text-primary", precision: "decimal" },
    { label: "Partite giocate", value: player?.matchesPlayed },
    { label: "Vittorie", value: player?.wins, valueClassName: "text-primary" },
    { label: "Sconfitte", value: player?.losses, valueClassName: "text-muted-foreground" },
    { label: "Affidabilità", value: player?.reliabilityScore, precision: 1 },
  ];

  return (
    <div className="min-w-0 space-y-3">
      {state.status === "error" ? (
        <div className="flex min-h-32 flex-wrap items-center justify-between gap-3">
          <p role="alert" className="min-w-0 break-words text-sm text-destructive">{state.message}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => setRetryCount((current) => current + 1)}>
            <RefreshCw aria-hidden="true" /> Riprova
          </Button>
        </div>
      ) : (
        <>
          <PlayerStatistics
            heading={<><Activity className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />Profilo giocatore</>}
            statistics={statistics}
            isLoading={state.status === "loading"}
          />
          {state.status === "loading" && <span className="sr-only" role="status">Caricamento dati giocatore...</span>}
        </>
      )}
      <div className="mt-4 flex justify-end">
        <Link to="/user/player" className={buttonVariants({ size: "sm" })}>
          Dettagli giocatore <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}