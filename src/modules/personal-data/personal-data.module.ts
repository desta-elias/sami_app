import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PersonalData } from './personal-data.entity';
import { PersonalDataService } from './personal-data.service';
import { PersonalDataController } from './personal-data.controller';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([PersonalData]), UsersModule],
  providers: [PersonalDataService],
  controllers: [PersonalDataController],
})
export class PersonalDataModule {}
