import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreatePersonalDataDto {
  @IsNotEmpty({ message: 'Label is required' })
  label!: string;

  @IsNotEmpty({ message: 'City is required' })
  city!: string;

  @IsNotEmpty({ message: 'Area is required' })
  area!: string;

  @IsNotEmpty({ message: 'Street is required' })
  street!: string;

  @IsNotEmpty({ message: 'House number is required' })
  houseNumber!: string;

  @IsOptional()
  floor?: string;

  @IsOptional()
  notes?: string;
}
