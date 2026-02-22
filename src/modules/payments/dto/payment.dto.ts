import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';
import { PaymentMethod, PaymentStatus } from '../payment.entity';
import { PaymentProvider } from '../payment.entity';

export class InitiatePaymentDto {
  @IsNumber()
  orderId: number;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsUrl()
  successUrl?: string;

  @IsOptional()
  @IsUrl()
  failureUrl?: string;

  @IsOptional()
  @IsString()
  callbackUrl?: string;
}

export class VerifyPaymentDto {
  @IsNumber()
  orderId: number;

  @IsString()
  transactionId: string;

  @IsOptional()
  @IsString()
  otp?: string;
}

export class PaymentCallbackDto {
  @IsString()
  transactionId: string;

  @IsString()
  providerTransactionId: string;

  @IsEnum(PaymentProvider)
  provider: PaymentProvider;

  @IsNumber()
  amount: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  failureReason?: string;

  @IsOptional()
  message?: string;
}

export class PaymentResponseDto {
  success: boolean;
  transactionId: string;
  message: string;
  paymentUrl?: string;
  amount?: number;
  paymentMethod?: PaymentMethod;
  orderId?: number;
}

export class UpdatePaymentStatusDto {
  @IsEnum(PaymentStatus)
  status: PaymentStatus;

  @IsOptional()
  @IsString()
  providerTransactionId?: string;

  @IsOptional()
  @IsString()
  failureReason?: string;
}
