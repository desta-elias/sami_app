import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  DecideAdminRequestDto,
  AdminRequestStatus,
} from './dto/decide-admin-request.dto';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }

  async countUsers(): Promise<number> {
    return this.usersRepository.count();
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findById(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = this.usersRepository.create(userData);
    return this.usersRepository.save(user);
  }

  async update(id: number, updateData: Partial<User>): Promise<User | null> {
    await this.usersRepository.update(id, updateData);
    return this.findById(id);
  }

  async updateProfileImage(userId: number, profileImageUrl: string): Promise<User | null> {
    await this.usersRepository.update(userId, { profileImageUrl });
    return this.findById(userId);
  }

  async requestAdmin(userId: number) {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.UserRole === 'owner') {
      throw new BadRequestException('Owner already has higher privileges');
    }

    if (user.UserRole === 'admin') {
      throw new BadRequestException('User is already an admin');
    }

    if (user.adminRequestStatus === 'pending') {
      throw new BadRequestException('Admin request is already pending');
    }

    await this.usersRepository.update(userId, {
      adminRequestStatus: 'pending',
    });

    return {
      message: 'Admin request submitted. Waiting for owner approval.',
    };
  }

  async getPendingAdminRequests(ownerUserId: number) {
    await this.ensureOwner(ownerUserId);

    return this.usersRepository.find({
      where: { adminRequestStatus: 'pending' },
      order: { id: 'ASC' },
      select: {
        id: true,
        email: true,
        username: true,
        phoneNumber: true,
        UserRole: true,
        adminRequestStatus: true,
      },
    });
  }

  async getOwnerDashboard(ownerUserId: number) {
    await this.ensureOwner(ownerUserId);

    const [
      totalUsers,
      totalOwners,
      totalAdmins,
      totalClients,
      pendingAdminRequests,
      approvedAdminRequests,
      rejectedAdminRequests,
    ] = await Promise.all([
      this.usersRepository.count(),
      this.usersRepository.countBy({ UserRole: 'owner' }),
      this.usersRepository.countBy({ UserRole: 'admin' }),
      this.usersRepository.countBy({ UserRole: 'client' }),
      this.usersRepository.countBy({
        adminRequestStatus: 'pending',
      }),
      this.usersRepository.countBy({
        adminRequestStatus: 'approved',
      }),
      this.usersRepository.countBy({
        adminRequestStatus: 'rejected',
      }),
    ]);

    return {
      users: {
        total: totalUsers,
        owners: totalOwners,
        admins: totalAdmins,
        clients: totalClients,
      },
      adminRequests: {
        pending: pendingAdminRequests,
        approved: approvedAdminRequests,
        rejected: rejectedAdminRequests,
      },
    };
  }

  async decideAdminRequest(
    ownerUserId: number,
    targetUserId: number,
    dto: DecideAdminRequestDto,
  ) {
    await this.ensureOwner(ownerUserId);

    const targetUser = await this.findById(targetUserId);
    if (!targetUser) {
      throw new NotFoundException('Requested user not found');
    }

    if (targetUser.UserRole === 'owner') {
      throw new BadRequestException('Owner role cannot be modified');
    }

    if (targetUser.adminRequestStatus !== 'pending') {
      throw new BadRequestException('This user has no pending admin request');
    }

    if (dto.adminRequestStatus === AdminRequestStatus.APPROVED) {
      await this.usersRepository.update(targetUserId, {
        UserRole: 'admin',
        adminRequestStatus: 'approved',
      });

      return { message: 'Admin request approved successfully' };
    }

    await this.usersRepository.update(targetUserId, {
      UserRole: 'client',
      adminRequestStatus: 'rejected',
    });

    return { message: 'Admin request rejected' };
  }

  private async ensureOwner(userId: number) {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.UserRole !== 'owner') {
      throw new ForbiddenException('Only owner can perform this action');
    }
  }
}
