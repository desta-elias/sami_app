import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PersonalDataService } from './personal-data.service';
import { CreatePersonalDataDto } from './dto/create-personal-data.dto';
import { UpdatePersonalDataDto } from './dto/update-personal-data.dto';

interface RequestWithUser {
  user: {
    userId: number;
    email: string;
  };
}

@Controller('personal-data')
@UseGuards(AuthGuard('jwt'))
export class PersonalDataController {
  constructor(private readonly personalDataService: PersonalDataService) {}

  @Get()
  async getMyPersonalData(@Req() req: RequestWithUser) {
    return this.personalDataService.getForUser(req.user.userId);
  }

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async createMyPersonalData(
    @Req() req: RequestWithUser,
    @Body() createDto: CreatePersonalDataDto,
  ) {
    return this.personalDataService.createForUser(req.user.userId, createDto);
  }

  @Patch()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async updateMyPersonalData(
    @Req() req: RequestWithUser,
    @Body() updateDto: UpdatePersonalDataDto,
  ) {
    return this.personalDataService.updateForUser(req.user.userId, updateDto);
  }
}
