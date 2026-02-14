import { Body, Controller, Post } from '@nestjs/common';
import { CartService } from './cart.service';

@Controller('cart')
export class CartController {
    constructor(private readonly cartService:CartService){}

    @Post('items')
    getCart(@Body('userId') userId){
        return this.cartService.getCart(userId);
    }

    @Post('add')
    addToCart(@Body() body){
        return this.cartService.addToCart(body);
    }

    @Post('remove')
    removeFromCart(@Body() body){
        return this.cartService.removeFromCart(body);
    }

    @Post('update')
    updateQuatity(@Body() body){
        return this.cartService.updateQuantity(body);
    }
}
