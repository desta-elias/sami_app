import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { PersonalDataModule } from './modules/personal-data/personal-data.module';
import { FoodManagementModule } from './modules/food-management/food-management.module';
import { OrdersModule } from './modules/orders/orders.module';
import { PaymentsModule } from './modules/payments/payments.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    UsersModule,
    AuthModule,
    PersonalDataModule,
    FoodManagementModule,
    OrdersModule,
    PaymentsModule,
  ],
})
export class AppModule {}
