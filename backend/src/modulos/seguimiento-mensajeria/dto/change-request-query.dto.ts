import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../compartido/dto/pagination-query.dto';

export class ChangeRequestQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(['PENDIENTE', 'RESUELTA'])
  status?: 'PENDIENTE' | 'RESUELTA';

  @IsOptional()
  @IsString()
  @MaxLength(120)
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  search?: string;
}
