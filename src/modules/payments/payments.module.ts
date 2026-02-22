import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { TelebirrService } from './services/telebirr.service';
import { Payment } from './payment.entity';
import { Order } from '../orders/order.entity';
import { UsersModule } from '../users/users.module';
import { ConfigModule } from '../../config/config.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payment, Order]),
    UsersModule,
    ConfigModule,
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService, TelebirrService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
