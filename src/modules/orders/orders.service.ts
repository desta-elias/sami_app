import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from './order.entity';
import { OrderItem } from './order-item.entity';
import { Food } from '../food-management/food.entity';
import { CreateOrderDto, OrderItemDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemsRepository: Repository<OrderItem>,
    @InjectRepository(Food)
    private foodsRepository: Repository<Food>,
  ) {}

  async createOrder(clientId: number, createOrderDto: CreateOrderDto): Promise<Order> {
    const { items, deliveryAddress, notes } = createOrderDto;

    // Calculate total amount and validate food items
    let totalAmount = 0;
    const orderItems: OrderItem[] = [];

    for (const item of items) {
      const food = await this.foodsRepository.findOne({ where: { id: item.foodId } });
      
      if (!food) {
        throw new NotFoundException(`Food item with ID ${item.foodId} not found`);
      }

      const subtotal = Number(food.price) * item.quantity;
      totalAmount += subtotal;

      const orderItem = this.orderItemsRepository.create({
        foodId: food.id,
        quantity: item.quantity,
        priceAtTime: food.price,
        subtotal,
      });
      
      orderItems.push(orderItem);
    }

    // Create order
    const order = this.ordersRepository.create({
      clientId,
      items: orderItems,
      totalAmount,
      deliveryAddress,
      notes,
      status: OrderStatus.PENDING,
    });

    return this.ordersRepository.save(order);
  }

  async getClientOrders(clientId: number): Promise<Order[]> {
    return this.ordersRepository.find({
      where: { clientId },
      relations: ['items', 'items.food', 'client'],
      order: { createdAt: 'DESC' },
    });
  }

  async getAllOrders(): Promise<Order[]> {
    return this.ordersRepository.find({
      relations: ['items', 'items.food', 'client'],
      order: { createdAt: 'DESC' },
    });
  }

  async getOrderById(orderId: number): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: { id: orderId },
      relations: ['items', 'items.food', 'client'],
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${orderId} not found`);
    }

    return order;
  }

  async updateOrderStatus(
    orderId: number,
    updateStatusDto: UpdateOrderStatusDto,
  ): Promise<Order> {
    const order = await this.getOrderById(orderId);
    order.status = updateStatusDto.status;
    return this.ordersRepository.save(order);
  }

  async getOrdersByStatus(status: OrderStatus): Promise<Order[]> {
    return this.ordersRepository.find({
      where: { status },
      relations: ['items', 'items.food', 'client'],
      order: { createdAt: 'DESC' },
    });
  }
}
