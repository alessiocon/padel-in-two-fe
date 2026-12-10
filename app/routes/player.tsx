import { useContext } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, Navigate } from "react-router";
import { PlayerDetails } from "~/components/players/player.details";
import { buttonVariants } from "~/components/ui/button";
import { AuthContext } from "~/store/context";

export function meta() {
  return [{ title: "Dettagli giocatore - Padel" }];
}

export default function PlayerPage() {
  const [auth] = useContext(AuthContext);

  if (!auth.auth) return <Navigate to="/auth" replace />;
  if (!auth.playerId) return <Navigate to="/user" replace />;

  return (
    <main className="min-h-screen bg-background p-4 text-foreground md:p-8">
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <Link to="/user" className={buttonVariants({ variant: "secondary", size: "sm" })}>
          <ArrowLeft aria-hidden="true" /> Profilo
        </Link>
        <div>
          <h1 className="text-xl font-bold">Dettagli giocatore</h1>
          <p className="mt-1 break-words text-sm text-muted-foreground">@{auth.username}</p>
        </div>
        <PlayerDetails key={`${auth.sub}:${auth.playerId}`} />
      </div>
    </main>
  );
}