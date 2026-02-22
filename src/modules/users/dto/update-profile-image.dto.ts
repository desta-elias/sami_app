import { IsString, IsOptional } from 'class-validator';

export class UpdateProfileImageDto {
  @IsString()
  @IsOptional()
  profileImageUrl?: string;
}
