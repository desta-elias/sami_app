import { IsEnum } from 'class-validator';

export enum AdminRequestStatus {
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export class DecideAdminRequestDto {
  @IsEnum(AdminRequestStatus)
  adminRequestStatus!: AdminRequestStatus;
}
