import type { MatchPropose } from "../common/Enum/match.propose";
import type { MatchScoreProps } from "./match.score.dto";

export class BookingMatchResDto {
    id: string;       
    bookingId: string;   
    winnerTeamNumber: number | null;

    proposeByTeamId?: string;
    proposeTeamName?: string;
    proposePlayerIds?: string[];
    pendingPlayerIds?: string[];

    team1Name: string;
    team2Name: string;

    proposeNumber: number;
    status: MatchPropose;
    sets: MatchScoreProps[];
}
