import type { MatchProposeDto } from "./match.propose.dto";

export class BookingResultProposeDto {
  matches: MatchProposeDto[];
  isStaff: boolean;
}