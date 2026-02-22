import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PersonalData } from './personal-data.entity';
import { CreatePersonalDataDto } from './dto/create-personal-data.dto';
import { UpdatePersonalDataDto } from './dto/update-personal-data.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class PersonalDataService {
  constructor(
    @InjectRepository(PersonalData)
    private readonly personalDataRepository: Repository<PersonalData>,
    private readonly usersService: UsersService,
  ) {}

  async getForUser(userId: number) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const personalData = await this.personalDataRepository.findOne({
      where: { userId },
    });

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        phoneNumber: user.phoneNumber,
      },
      personalData,
    };
  }

  async createForUser(userId: number, dto: CreatePersonalDataDto) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existing = await this.personalDataRepository.findOne({
      where: { userId },
    });
    if (existing) {
      throw new BadRequestException(
        'Personal data already exists. Use PATCH to update it.',
      );
    }

    const created = this.personalDataRepository.create({
      ...dto,
      userId,
    });
    const saved = await this.personalDataRepository.save(created);

    return {
      message: 'Personal data created successfully',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        phoneNumber: user.phoneNumber,
      },
      personalData: saved,
    };
  }

  async updateForUser(userId: number, dto: UpdatePersonalDataDto) {
    const existing = await this.personalDataRepository.findOne({
      where: { userId },
    });
    if (!existing) {
      throw new NotFoundException(
        'Personal data not found. Use POST to create it first.',
      );
    }

    await this.personalDataRepository.update(existing.id, dto);
    const updated = await this.personalDataRepository.findOne({
      where: { userId },
    });

    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      message: 'Personal data updated successfully',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        phoneNumber: user.phoneNumber,
      },
      personalData: updated,
    };
  }
}
