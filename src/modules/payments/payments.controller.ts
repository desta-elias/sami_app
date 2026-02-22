import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PaymentsService } from './payments.service';
import { InitiatePaymentDto, VerifyPaymentDto, PaymentCallbackDto } from './dto/payment.dto';
import { PaymentProvider } from './payment.entity';

interface RequestWithUser {
  user: {
    userId: number;
    email: string;
  };
}

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  /**
   * Initiate a payment for an order
   * POST /payments/initiate
   */
  @Post('initiate')
  @UseGuards(AuthGuard('jwt'))
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async initiatePayment(
    @Req() req: RequestWithUser,
    @Body() initiatePaymentDto: InitiatePaymentDto,
  ) {
    return this.paymentsService.initiatePayment(req.user.userId, initiatePaymentDto);
  }

  /**
   * Verify a payment transaction
   * POST /payments/verify
   */
  @Post('verify')
  @UseGuards(AuthGuard('jwt'))
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async verifyPayment(
    @Req() req: RequestWithUser,
    @Body() verifyPaymentDto: VerifyPaymentDto,
  ) {
    return this.paymentsService.verifyPayment(req.user.userId, verifyPaymentDto);
  }

  /**
   * Handle payment callback from providers
   * POST /payments/callback/:provider
   */
  @Post('callback/:provider')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async handleCallback(
    @Param('provider') provider: string,
    @Body() callbackDto: PaymentCallbackDto,
  ) {
    const paymentProvider = this.mapStringToProvider(provider);
    return this.paymentsService.handleCallback(paymentProvider, callbackDto);
  }

  /**
   * Get payment status for an order
   * GET /payments/order/:orderId
   */
  @Get('order/:orderId')
  @UseGuards(AuthGuard('jwt'))
  async getPaymentByOrderId(
    @Param('orderId', ParseIntPipe) orderId: number,
  ) {
    return this.paymentsService.getPaymentByOrderId(orderId);
  }

  /**
   * Get all payments for the current user
   * GET /payments/my-payments
   */
  @Get('my-payments')
  @UseGuards(AuthGuard('jwt'))
  async getMyPayments(@Req() req: RequestWithUser) {
    return this.paymentsService.getUserPayments(req.user.userId);
  }

  /**
   * Process a refund
   * POST /payments/refund/:orderId
   */
  @Post('refund/:orderId')
  @UseGuards(AuthGuard('jwt'))
  async processRefund(
    @Param('orderId', ParseIntPipe) orderId: number,
  ) {
    return this.paymentsService.processRefund(orderId);
  }

  /**
   * Map string provider to enum
   */
  private mapStringToProvider(provider: string): PaymentProvider {
    switch (provider.toLowerCase()) {
      case 'telebirr':
        return PaymentProvider.TELEBIRR;
      case 'cbe_birr':
      case 'cbebirr':
        return PaymentProvider.CBE_BIRR;
      case 'ethswitch':
        return PaymentProvider.ETHSWITCH;
      default:
        return PaymentProvider.TELEBIRR;
    }
  }
}
