import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RegisterUserDto } from '../users/dto/register-user.dto';
import { LoginUserDto } from '../users/dto/login-user.dto';

import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterUserDto) {
    const { email, username, password, phoneNumber } = registerDto;
    const existing = await this.usersService.findByEmail(email);
    if (existing) {
      throw new BadRequestException('Email already in use');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const totalUsers = await this.usersService.countUsers();
    const assignedRole: User['UserRole'] =
      totalUsers === 0 ? 'owner' : 'client';

    const user = await this.usersService.create({
      email,
      username,
      password: hashedPassword,
      phoneNumber,
      UserRole: assignedRole,
    });

    return {
      message:
        assignedRole === 'owner'
          ? 'Registration successful. You are the owner of this application.'
          : 'Registration successful',
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        phoneNumber: user.phoneNumber,
        UserRole: user.UserRole,
        adminRequestStatus: user.adminRequestStatus,
      },
    };
  }

  async login(loginDto: LoginUserDto) {
    const { email, password } = loginDto;
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        phoneNumber: user.phoneNumber,
        UserRole: user.UserRole,
        adminRequestStatus: user.adminRequestStatus,
        profileImageUrl: user.profileImageUrl,
      },
    };
  }

  private async generateTokens(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.UserRole };
    const rawAccess = process.env.JWT_EXPIRES_IN;
    const rawRefresh = process.env.JWT_REFRESH_EXPIRES_IN;
    const accessExpires =
      rawAccess && !Number.isNaN(Number(rawAccess))
        ? Number(rawAccess)
        : rawAccess || '15m';
    const refreshExpires =
      rawRefresh && !Number.isNaN(Number(rawRefresh))
        ? Number(rawRefresh)
        : rawRefresh || '7d';

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_SECRET,
        expiresIn: accessExpires as JwtSignOptions['expiresIn'],
      }),
      this.jwtService.signAsync(payload, {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: refreshExpires as JwtSignOptions['expiresIn'],
      }),
    ]);

    await this.usersService.update(user.id, { refreshToken });

    return {
      accessToken,
      refreshToken,
    };
  }
}
