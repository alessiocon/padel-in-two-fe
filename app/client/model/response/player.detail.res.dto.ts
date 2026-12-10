import type { PlayerBookingResultDto } from "./player.booking.res.dto";
import type { PlayerLevelHistoryDto } from "./player.level.history.dto";
import { PlayerQuickResDto } from "./player.quick.res.dto";

export class PlayerDetailResDto extends PlayerQuickResDto {
  bookings: PlayerBookingResultDto[];
  levelHistory: PlayerLevelHistoryDto[];
  setsWon: number;
  setsLost: number;
  gamesWon: number;
  gamesLost: number;
}