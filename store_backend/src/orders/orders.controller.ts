import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) { }

    @Post('create')
    createOrder(@Body() data) {
        return this.ordersService.createOrder(data);
    }

    @Get('user/:userId')
    getUserOrders(@Param('userId') userId) {
        return this.ordersService.getUserOrders(userId);
    }

    @Get('all')
    getAllOrders() {
        return this.ordersService.getAllOrders();
    }

    @Post('status/:id')
    updateOrderStatus(@Param('id') id, @Body('status') status) {
        return this.ordersService.updateOrderStatus(id, status);
    }
}
