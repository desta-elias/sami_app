import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { FoodManagementController } from './food-management.controller';
import { Food } from './food.entity';
import { FoodManagementService } from './food-management.service';

@Module({
  imports: [TypeOrmModule.forFeature([Food]), UsersModule],
  controllers: [FoodManagementController],
  providers: [FoodManagementService],
})
export class FoodManagementModule {}
