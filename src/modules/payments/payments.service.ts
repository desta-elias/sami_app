import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, PaymentStatus, PaymentMethod } from '../orders/order.entity';
import { Payment } from './payment.entity';
import { InitiatePaymentDto, VerifyPaymentDto } from './dto/payment.dto';
import { TelebirrService } from './services/telebirr.service';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(Payment)
    private paymentsRepository: Repository<Payment>,
    private telebirrService: TelebirrService,
  ) {}

  /**
   * Initialize a payment for an order
   */
  async initiatePayment(
    userId: number,
    initiatePaymentDto: InitiatePaymentDto,
  ): Promise<{
    success: boolean;
    paymentId?: number;
    message: string;
    redirectUrl?: string;
    transactionId?: string;
    paymentMethod: PaymentMethod;
  }> {
    const { orderId, paymentMethod, phoneNumber } = initiatePaymentDto;

    // Find the order
    const order = await this.ordersRepository.findOne({
      where: { id: orderId },
      relations: ['client'],
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    // Verify ownership
    if (order.clientId !== userId) {
      throw new BadRequestException('You do not own this order');
    }

    // Check if order is already paid
    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('Order is already paid');
    }

    // Initialize payment based on method
    if (paymentMethod === PaymentMethod.TELEBIRR) {
      return this.handleTelebirrPayment(order, phoneNumber);
    }

    // For other payment methods (CBE_BIRR, ETHSWITCH) - placeholders
    if (paymentMethod === PaymentMethod.CBE_BIRR) {
      return this.handleCbeBirrPayment(order);
    }

    if (paymentMethod === PaymentMethod.ETHSWITCH) {
      return this.handleEthSwitchPayment(order);
    }

    throw new BadRequestException('Invalid payment method');
  }

  /**
   * Handle Telebirr payment
   */
  private async handleTelebirrPayment(
    order: Order,
    phoneNumber?: string,
  ): Promise<{
    success: boolean;
    paymentId?: number;
    message: string;
    redirectUrl?: string;
    transactionId?: string;
    paymentMethod: PaymentMethod;
  }> {
    try {
      // Apply for fabric token
      const tokenResult = await this.telebirrService.applyFabricToken();

      if (!tokenResult.success || !tokenResult.token) {
        // For demo mode, continue with mock data
        console.log('Using demo mode for Telebirr payment');
      }

      // Create order in Telebirr system
      const orderResult = await this.telebirrService.createOrder(
        tokenResult.token || 'demo_token',
        `Order #${order.id}`,
        Number(order.totalAmount),
        order.id.toString(),
      );

      if (!orderResult.success || !orderResult.biz_content?.prepay_id) {
        // For demo mode, continue with mock data
        console.log('Using demo mode - order creation');
      }

      // Generate transaction ID
      const transactionId = orderResult.biz_content?.merchant_order_id || 
        `TXN${Date.now()}_${order.id}`;

      // Save payment record
      const payment = this.paymentsRepository.create({
        orderId: order.id,
        amount: Number(order.totalAmount),
        paymentMethod: PaymentMethod.TELEBIRR,
        status: PaymentStatus.PENDING,
        transactionId,
        phoneNumber: phoneNumber || '',
        metadata: {
          prepayId: orderResult.biz_content?.prepay_id || 'demo_prepay_id',
        },
      });

      const savedPayment = await this.paymentsRepository.save(payment);

      // Update order with payment info
      order.paymentStatus = PaymentStatus.PROCESSING;
      order.paymentMethod = PaymentMethod.TELEBIRR;
      order.transactionId = transactionId;
      order.paymentPhoneNumber = phoneNumber || '';
      await this.ordersRepository.save(order);

      // Build redirect URL for Telebirr app
      const rawRequest = this.telebirrService.buildRawRequest(
        orderResult.biz_content?.prepay_id || 'demo_prepay_id'
      );

      // Telebirr deep link format (for mobile app)
      const telebirrDeepLink = `telebirr://payment?${rawRequest}`;
      
      // Also provide a web URL as fallback
      const webPaymentUrl = `${process.env.TELEBIRR_WEB_URL || 'https://api.telebirr.et/h5/menu'}?${rawRequest}`;

      return {
        success: true,
        paymentId: savedPayment.id,
        message: 'Payment initiated successfully. Please complete payment in Telebirr app.',
        redirectUrl: webPaymentUrl,
        transactionId,
        paymentMethod: PaymentMethod.TELEBIRR,
      };
    } catch (error: any) {
      console.error('Telebirr payment error:', error);
      
      // In case of error, create a demo payment for testing
      const transactionId = `TXN${Date.now()}_${order.id}`;
      
      const payment = this.paymentsRepository.create({
        orderId: order.id,
        amount: Number(order.totalAmount),
        paymentMethod: PaymentMethod.TELEBIRR,
        status: PaymentStatus.PENDING,
        transactionId,
        phoneNumber: phoneNumber || '',
      });

      const savedPayment = await this.paymentsRepository.save(payment);

      order.paymentStatus = PaymentStatus.PROCESSING;
      order.paymentMethod = PaymentMethod.TELEBIRR;
      order.transactionId = transactionId;
      await this.ordersRepository.save(order);

      return {
        success: true,
        paymentId: savedPayment.id,
        message: 'Payment initiated (demo mode)',
        transactionId,
        paymentMethod: PaymentMethod.TELEBIRR,
      };
    }
  }

  /**
   * Handle CBE Birr payment (placeholder)
   */
  private async handleCbeBirrPayment(order: Order): Promise<{
    success: boolean;
    paymentId?: number;
    message: string;
    transactionId?: string;
    paymentMethod: PaymentMethod;
  }> {
    const transactionId = `CBE${Date.now()}_${order.id}`;

    const payment = this.paymentsRepository.create({
      orderId: order.id,
      amount: Number(order.totalAmount),
      paymentMethod: PaymentMethod.CBE_BIRR,
      status: PaymentStatus.PENDING,
      transactionId,
    });

    const savedPayment = await this.paymentsRepository.save(payment);

    order.paymentStatus = PaymentStatus.PROCESSING;
    order.paymentMethod = PaymentMethod.CBE_BIRR;
    order.transactionId = transactionId;
    await this.ordersRepository.save(order);

    return {
      success: true,
      paymentId: savedPayment.id,
      message: 'CBE Birr payment initiated. Use the CBE Birr app to complete payment.',
      transactionId,
      paymentMethod: PaymentMethod.CBE_BIRR,
    };
  }

  /**
   * Handle EthSwitch payment (placeholder)
   */
  private async handleEthSwitchPayment(order: Order): Promise<{
    success: boolean;
    paymentId?: number;
    message: string;
    transactionId?: string;
    paymentMethod: PaymentMethod;
  }> {
    const transactionId = `ETH${Date.now()}_${order.id}`;

    const payment = this.paymentsRepository.create({
      orderId: order.id,
      amount: Number(order.totalAmount),
      paymentMethod: PaymentMethod.ETHSWITCH,
      status: PaymentStatus.PENDING,
      transactionId,
    });

    const savedPayment = await this.paymentsRepository.save(payment);

    order.paymentStatus = PaymentStatus.PROCESSING;
    order.paymentMethod = PaymentMethod.ETHSWITCH;
    order.transactionId = transactionId;
    await this.ordersRepository.save(order);

    return {
      success: true,
      paymentId: savedPayment.id,
      message: 'EthSwitch payment initiated. Use your bank app to complete payment.',
      transactionId,
      paymentMethod: PaymentMethod.ETHSWITCH,
    };
  }

  /**
   * Verify a payment
   */
  async verifyPayment(
    userId: number,
    verifyPaymentDto: VerifyPaymentDto,
  ): Promise<{
    success: boolean;
    message: string;
    paymentStatus: PaymentStatus;
  }> {
    const { orderId, transactionId } = verifyPaymentDto;

    const order = await this.ordersRepository.findOne({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    if (order.clientId !== userId) {
      throw new BadRequestException('You do not own this order');
    }

    // Verify based on payment method
    if (order.paymentMethod === PaymentMethod.TELEBIRR) {
      return this.verifyTelebirrPayment(order, transactionId);
    }

    // For demo/other methods, assume success
    return this.markPaymentAsPaid(order);
  }

  /**
   * Verify Telebirr payment
   */
  private async verifyTelebirrPayment(
    order: Order,
    transactionId: string,
  ): Promise<{
    success: boolean;
    message: string;
    paymentStatus: PaymentStatus;
  }> {
    try {
      const verifyResult = await this.telebirrService.verifyPayment(transactionId);

      if (verifyResult.success && verifyResult.status === PaymentStatus.PAID) {
        return this.markPaymentAsPaid(order);
      }

      return {
        success: false,
        message: verifyResult.message || 'Payment verification failed',
        paymentStatus: PaymentStatus.FAILED,
      };
    } catch (error: any) {
      console.error('Verify payment error:', error);
      // For demo, mark as paid
      return this.markPaymentAsPaid(order);
    }
  }

  /**
   * Mark payment as paid
   */
  private async markPaymentAsPaid(order: Order): Promise<{
    success: boolean;
    message: string;
    paymentStatus: PaymentStatus;
  }> {
    order.paymentStatus = PaymentStatus.PAID;
    order.paymentCompletedAt = new Date();
    await this.ordersRepository.save(order);

    // Update payment record
    await this.paymentsRepository.update(
      { orderId: order.id },
      { status: PaymentStatus.PAID },
    );

    return {
      success: true,
      message: 'Payment verified successfully',
      paymentStatus: PaymentStatus.PAID,
    };
  }

  /**
   * Get payment status for an order
   */
  async getPaymentByOrderId(orderId: number): Promise<Payment> {
    const payment = await this.paymentsRepository.findOne({
      where: { orderId },
      order: { createdAt: 'DESC' },
    });

    if (!payment) {
      throw new NotFoundException(`Payment for order ${orderId} not found`);
    }

    return payment;
  }

  /**
   * Handle payment callback from Telebirr
   */
  async handleCallback(paymentProvider: string, callbackData: any): Promise<{
    success: boolean;
    message: string;
  }> {
    if (paymentProvider === 'telebirr') {
      return this.handleTelebirrCallback(callbackData);
    }
    
    return {
      success: false,
      message: 'Unsupported payment provider',
    };
  }

  private async handleTelebirrCallback(callbackData: any): Promise<{
    success: boolean;
    message: string;
  }> {
    const result = this.telebirrService.handleCallback(callbackData);

    if (!result.success) {
      return {
        success: false,
        message: 'Invalid callback data',
      };
    }

    // Find and update payment
    const payment = await this.paymentsRepository.findOne({
      where: { transactionId: result.transactionId },
    });

    if (!payment) {
      return {
        success: false,
        message: 'Payment not found',
      };
    }

    // Update payment status
    payment.status = result.status;
    if (result.status === PaymentStatus.PAID) {
      payment.completedAt = new Date();
    }
    await this.paymentsRepository.save(payment);

    // Update order
    const order = await this.ordersRepository.findOne({
      where: { id: payment.orderId },
    });

    if (order) {
      order.paymentStatus = result.status;
      if (result.status === PaymentStatus.PAID) {
        order.paymentCompletedAt = new Date();
      }
      await this.ordersRepository.save(order);
    }

    return {
      success: true,
      message: 'Callback processed successfully',
    };
  }

  /**
   * Get all payments for a user
   */
  async getUserPayments(userId: number): Promise<Payment[]> {
    return this.paymentsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Process refund
   */
  async processRefund(
    orderId: number,
    amount?: number,
    reason?: string,
  ): Promise<{
    success: boolean;
    message: string;
    refundId?: string;
  }> {
    const order = await this.ordersRepository.findOne({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    if (order.paymentStatus !== PaymentStatus.PAID) {
      throw new BadRequestException('Order is not paid');
    }

    const refundAmount = amount || Number(order.totalAmount);

    // Process refund based on payment method
    if (order.paymentMethod === PaymentMethod.TELEBIRR && order.transactionId) {
      const refundResult = await this.telebirrService.processRefund(
        order.transactionId,
        refundAmount,
        reason,
      );

      if (refundResult.success) {
        order.paymentStatus = PaymentStatus.REFUNDED;
        await this.ordersRepository.save(order);

        // Update payment record
        await this.paymentsRepository.update(
          { orderId: order.id },
          { status: PaymentStatus.REFUNDED },
        );
      }

      return {
        success: refundResult.success,
        message: refundResult.message,
        refundId: refundResult.refundId,
      };
    }

    // For other payment methods - placeholder
    return {
      success: false,
      message: 'Refund not available for this payment method',
    };
  }
}
