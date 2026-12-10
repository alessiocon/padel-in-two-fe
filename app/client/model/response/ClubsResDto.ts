import type { ClubStatusDto } from "../common/Enum/ClubStatusDto";
import type { PromotionType } from "../common/Enum/promotion.type";
import type { OpeningHoursRuleResponseDto } from "./opening-hours-rules.res.dto";

export class ClubsResDto {
  id: string;

  name: string;

  email: string;

  status: ClubStatusDto;

  slotDurationMinutes: number;

  position: string;

  racketPrice: number;

  courtsInDoor: number;

  courtsOutDoor: number;

  averagePrice: number;

  promotions: PromotionType[];

  openingHours!: OpeningHoursRuleResponseDto[];
}
