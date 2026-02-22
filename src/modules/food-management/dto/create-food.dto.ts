import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { FoodCategory, FoodType } from '../food.entity';

export class CreateFoodDto {
  @IsString()
  @IsNotEmpty()
  imageUrl: string;

  @IsString()
  @IsNotEmpty()
  itemName: string;

  @Transform(({ value }) => Number(value))
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  price: number;

  @IsEnum(FoodType)
  type: FoodType;

  @IsEnum(FoodCategory)
  category: FoodCategory;

  @IsOptional()
  @IsString()
  aboutFood?: string;
}
