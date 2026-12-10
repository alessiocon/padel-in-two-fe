export class OpeningHoursRuleResponseDto {
  id: string;
  weekdays: number[];
  openingTime: string;
  closingTime: string;
  validFrom: string | null;
  validUntil: string | null;
  priority: number;
}