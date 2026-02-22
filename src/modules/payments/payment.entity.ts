import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Order, PaymentStatus, PaymentMethod as OrderPaymentMethod } from '../orders/order.entity';
import { User } from '../users/user.entity';

// Re-export enums from Order entity
export { PaymentStatus, PaymentMethod } from '../orders/order.entity';

export enum PaymentProvider {
  TELEBIRR = 'telebirr',
  CBE_BIRR = 'cbe_birr',
  ETHSWITCH = 'ethswitch',
}

@Entity()
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  orderId: number;

  @ManyToOne(() => Order)
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column({ nullable: true })
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({
    type: 'enum',
    enum: OrderPaymentMethod,
  })
  paymentMethod: OrderPaymentMethod;

  @Column({
    type: 'enum',
    enum: PaymentProvider,
    nullable: true,
  })
  provider: PaymentProvider;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus;

  @Column({ nullable: true })
  transactionId: string;

  @Column({ nullable: true })
  providerTransactionId: string;

  @Column({ nullable: true })
  phoneNumber: string;

  @Column({ nullable: true })
  failureReason: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @Column({ nullable: true })
  callbackUrl: string;

  @Column({ nullable: true })
  successUrl: string;

  @Column({ nullable: true })
  failureUrl: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  completedAt: Date;
}
