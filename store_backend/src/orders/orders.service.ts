import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/orderItem.entity';
import { Cart } from 'src/cart/entities/cart.entity';
import { CartItem } from 'src/cart/entities/cartItem.entity';

@Injectable()
export class OrdersService {
    constructor(
        @InjectRepository(Order)
        private orderRepository: Repository<Order>,
        @InjectRepository(OrderItem)
        private orderItemRepository: Repository<OrderItem>,
        @InjectRepository(Cart)
        private cartRepository: Repository<Cart>,
        @InjectRepository(CartItem)
        private cartItemRepository: Repository<CartItem>,
    ) { }

    async createOrder(data) {
        const { userId, fullName, address, phone } = data;

        const cart = await this.cartRepository.findOne({
            where: { user: { id: userId } },
            relations: ['items', 'items.product']
        });

        if (!cart || cart.items.length === 0) {
            throw new Error('Cart is empty');
        }

        const total = cart.items.reduce((sum, item) => sum + (parseFloat(item.product.price as any) * item.quantity), 0);

        const order = this.orderRepository.create({
            user: { id: userId } as any,
            total,
            status: 'PENDING'
        });

        const savedOrder = await this.orderRepository.save(order);

        const orderItems = cart.items.map(cartItem => {
            return this.orderItemRepository.create({
                order: savedOrder,
                product: cartItem.product,
                quantity: cartItem.quantity,
                price: cartItem.product.price
            });
        });

        await this.orderItemRepository.save(orderItems);

        await this.cartItemRepository.remove(cart.items);

        return {
            success: true,
            message: 'Order created successfully',
            orderId: savedOrder.id
        };
    }

    async getUserOrders(userId) {
        const orders = await this.orderRepository.find({
            where: { user: { id: userId } },
            relations: ['items', 'items.product'],
            order: { createdAt: 'DESC' }
        });

        return {
            success: true,
            orders
        };
    }

    async getAllOrders() {
        const orders = await this.orderRepository.find({
            relations: ['user', 'items', 'items.product'],
            order: { createdAt: 'DESC' }
        });

        return {
            success: true,
            orders
        };
    }

    async updateOrderStatus(id, status) {
        try {
            await this.orderRepository.update(id, { status });
            return {
                success: true,
                message: 'Order status updated successfully'
            };
        } catch (e) {
            console.error(e);
            return {
                success: false,
                message: 'Failed to update order status'
            };
        }
    }
}
