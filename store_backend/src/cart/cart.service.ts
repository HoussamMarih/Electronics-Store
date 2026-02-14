import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Cart } from './entities/cart.entity';
import { Repository } from 'typeorm';
import { CartItem } from './entities/cartItem.entity';
import { Product } from 'src/products/product.entity';

@Injectable()
export class CartService {
    constructor(
        @InjectRepository(Cart)
        private cartRepository:Repository<Cart>,

        @InjectRepository(CartItem)
        private cartItemRepository:Repository<CartItem>,

        @InjectRepository(Product)
        private productRepository:Repository<Product>
    ){}

    async getCart(userId){
        const cart=await this.cartRepository.findOne({
            where:{user:{id:userId}},
            relations: ['items', 'items.product']
        });
        if (!cart) throw new Error('Cart not found');
        return{
            success:true,
            cart
        }
    }

    async addToCart(data){
        const {productId,userId}=data;

        const cart=await this.cartRepository.findOne({
            where:{user:{id:userId}},
            relations: ['items', 'items.product']
        });

        const product=await this.productRepository.findOneBy({id:productId});

        if (!cart) throw new Error('Cart not found');
        if (!product) throw new Error('Product not found');

        let cartItem = await this.cartItemRepository.findOne({
        where: {
            cart: { id: cart.id },
            product: { id: productId }
        },
        relations: ['product']
    });

        if (cartItem) {
            cartItem.quantity += 1;
            await this.cartItemRepository.save(cartItem);
        } else {
            const newItem = this.cartItemRepository.create({
                cart,
                product,
                quantity: 1,
            });
            await this.cartItemRepository.save(newItem);
        }

        return {
            success: true,
            message: 'Product added to cart'
        };
    }


    async removeFromCart(data){
        const {itemId,userId}=data;

        const cartItem = await this.cartItemRepository.findOne({
            where: {
            id:itemId,
            cart: { user: { id: userId } },
            },
            relations: ['cart', 'product']
        });

        if (!cartItem) {
            return {
            success: false,
            message: 'Product not found in cart'
            };
        }

        await this.cartItemRepository.remove(cartItem);

        return {
            success: true,
            message: 'Product removed from cart'
        };
    }

    async updateQuantity(data){
        const {itemId,userId,type}=data;

        const cartItem = await this.cartItemRepository.findOne({
            where: {
            id:itemId,
            cart: { user: { id: userId } },
            },
            relations: ['cart', 'product']
        });

        if (!cartItem) {
            return {
            success: false,
            message: 'Product not found in cart'
            };
        }
        if(type==="increase"){
            cartItem.quantity+=1;
        }else{
            cartItem.quantity-=1;
        }
        await this.cartItemRepository.save(cartItem);
        return {
            success: true,
            message: 'Quantity updated successfully'
        };
    }
}
