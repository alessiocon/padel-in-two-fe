import type { OpeningHoursRuleResponseDto } from "./opening-hours-rules.res.dto";

export class UpdateOpeningHoursResponseDto {
  openingHours!: OpeningHoursRuleResponseDto[];
  cancelledBookings!: number;
}