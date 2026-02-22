import { IsOptional } from 'class-validator';

export class UpdatePersonalDataDto {
  @IsOptional()
  label?: string;

  @IsOptional()
  city?: string;

  @IsOptional()
  area?: string;

  @IsOptional()
  street?: string;

  @IsOptional()
  houseNumber?: string;

  @IsOptional()
  floor?: string;

  @IsOptional()
  notes?: string;
}
