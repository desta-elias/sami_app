import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  username: string;

  @Column()
  password: string;

  @Column()
  phoneNumber: string;

  @Column({
    type: 'enum',
    enum: ['owner', 'admin', 'client'],
    default: 'client',
  })
  UserRole: 'owner' | 'admin' | 'client';

  @Column({
    type: 'enum',
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  })
  adminRequestStatus: 'pending' | 'approved' | 'rejected';

  @Column({ nullable: true })
  refreshToken: string;

  @Column({ nullable: true })
  profileImageUrl: string;
}
