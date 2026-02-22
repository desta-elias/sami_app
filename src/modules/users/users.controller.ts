import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
  UsePipes,
  UseInterceptors,
  ValidationPipe,
  UploadedFile,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { DecideAdminRequestDto } from './dto/decide-admin-request.dto';
import { UsersService } from './users.service';

interface RequestWithUser {
  user: {
    userId: number;
    email: string;
  };
}

@Controller('users')
@UseGuards(AuthGuard('jwt'))
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getMe(@Req() req: RequestWithUser) {
    const user = await this.usersService.findById(req.user.userId);
    return {
      id: user?.id,
      email: user?.email,
      username: user?.username,
      phoneNumber: user?.phoneNumber,
      UserRole: user?.UserRole,
      adminRequestStatus: user?.adminRequestStatus,
      profileImageUrl: user?.profileImageUrl,
    };
  }

  @Post('me/profile-image')
  @UseInterceptors(
    FileInterceptor('profileImage', {
      storage: diskStorage({
        destination: './uploads/profile-images',
        filename: (req: any, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          const filename = `profile-${req.user?.userId}-${uniqueSuffix}${ext}`;
          cb(null, filename);
        },
      }),
    }),
  )
  async updateProfileImage(
    @Req() req: RequestWithUser,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    const profileImageUrl = `/uploads/profile-images/${file.filename}`;
    const user = await this.usersService.updateProfileImage(
      req.user.userId,
      profileImageUrl,
    );
    return {
      message: 'Profile image updated successfully',
      profileImageUrl: user?.profileImageUrl,
    };
  }

  @Post('me/request-admin')
  async requestAdmin(@Req() req: RequestWithUser) {
    return this.usersService.requestAdmin(req.user.userId);
  }

  @Get('admin-requests')
  async getPendingAdminRequests(@Req() req: RequestWithUser) {
    return this.usersService.getPendingAdminRequests(req.user.userId);
  }

  @Get('owner-dashboard')
  async getOwnerDashboard(@Req() req: RequestWithUser) {
    return this.usersService.getOwnerDashboard(req.user.userId);
  }

  @Patch('admin-requests/:id')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async decideAdminRequest(
    @Req() req: RequestWithUser,
    @Param('id', ParseIntPipe) targetUserId: number,
    @Body() dto: DecideAdminRequestDto,
  ) {
    return this.usersService.decideAdminRequest(
      req.user.userId,
      targetUserId,
      dto,
    );
  }
}
