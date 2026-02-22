import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { CreateFoodDto } from './dto/create-food.dto';
import { UpdateFoodDto } from './dto/update-food.dto';
import { Food } from './food.entity';

@Injectable()
export class FoodManagementService {
  constructor(
    @InjectRepository(Food)
    private readonly foodRepository: Repository<Food>,
    private readonly usersService: UsersService,
  ) {}

  async findAll() {
    return this.foodRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const food = await this.foodRepository.findOne({ where: { id } });
    if (!food) {
      throw new NotFoundException('Food item not found');
    }
    return food;
  }

  async create(requestUserId: number, dto: CreateFoodDto) {
    await this.ensureManager(requestUserId);
    const created = this.foodRepository.create(dto);
    return this.foodRepository.save(created);
  }

  async update(requestUserId: number, id: number, dto: UpdateFoodDto) {
    await this.ensureManager(requestUserId);
    const food = await this.findOne(id);

    Object.assign(food, dto);
    return this.foodRepository.save(food);
  }

  async remove(requestUserId: number, id: number) {
    await this.ensureManager(requestUserId);
    const food = await this.findOne(id);
    await this.foodRepository.remove(food);

    return { message: 'Food item deleted successfully' };
  }

  private async ensureManager(userId: number) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.UserRole !== 'admin' && user.UserRole !== 'owner') {
      throw new ForbiddenException('Only admin or owner can manage food items');
    }
  }
}
