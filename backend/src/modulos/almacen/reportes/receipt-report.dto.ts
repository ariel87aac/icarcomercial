import { BadRequestException } from '@nestjs/common';
import { IsDateString, Matches } from 'class-validator';

export class ReceiptReportQueryDto {
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  from: string;

  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  to: string;
}

export function validateReceiptRange(query: ReceiptReportQueryDto): void {
  const valid = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  };
  if (!valid(query.from) || !valid(query.to)) {
    throw new BadRequestException('Seleccione fechas válidas en formato AAAA-MM-DD.');
  }
  if (query.from > query.to) throw new BadRequestException('La fecha Desde no puede ser posterior a Hasta.');
}
