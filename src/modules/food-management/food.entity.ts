import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum FoodType {
  FOOD = 'food',
  DRINKS = 'drinks',
  BREAKFAST = 'breakfast',
}

export enum FoodCategory {
  MAIN = 'main',
  SALAD = 'salad',
  SOUP = 'soup',
  DONUT = 'donut',
}

@Entity()
export class Food {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  imageUrl: string;

  @Column()
  itemName: string;

  @Column({ type: 'text', nullable: true })
  aboutFood: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({
    type: 'enum',
    enum: FoodType,
    default: FoodType.FOOD,
  })
  type: FoodType;

  @Column({
    type: 'enum',
    enum: FoodCategory,
    default: FoodCategory.MAIN,
  })
  category: FoodCategory;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
