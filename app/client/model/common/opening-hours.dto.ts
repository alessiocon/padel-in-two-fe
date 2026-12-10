export class OpeningHoursRuleDto {
  weekdays: number[];
  openingTime: string;
  closingTime: string;
  validFrom?: string | null;
  validUntil?: string | null;
  priority: number = 0;
}