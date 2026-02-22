import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreateFoodDto } from './dto/create-food.dto';
import { UpdateFoodDto } from './dto/update-food.dto';
import { FoodManagementService } from './food-management.service';

interface RequestWithUser {
  user: {
    userId: number;
    email: string;
  };
}

@Controller('food-management')
export class FoodManagementController {
  constructor(private readonly foodManagementService: FoodManagementService) {}

  @Get()
  async findAllFoods() {
    return this.foodManagementService.findAll();
  }

  @Get(':id')
  async findOneFood(@Param('id', ParseIntPipe) id: number) {
    return this.foodManagementService.findOne(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async createFood(
    @Req() req: RequestWithUser,
    @Body() createFoodDto: CreateFoodDto,
  ) {
    return this.foodManagementService.create(req.user.userId, createFoodDto);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'))
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async updateFood(
    @Req() req: RequestWithUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFoodDto: UpdateFoodDto,
  ) {
    return this.foodManagementService.update(
      req.user.userId,
      id,
      updateFoodDto,
    );
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  async deleteFood(
    @Req() req: RequestWithUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.foodManagementService.remove(req.user.userId, id);
  }
}
