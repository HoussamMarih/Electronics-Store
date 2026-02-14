import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Cart } from "./cart.entity";
import { Product } from "src/products/product.entity";


@Entity()
export class CartItem{
    @PrimaryGeneratedColumn()
    id:number;

    @Column({default:1})
    quantity:number;

    @ManyToOne(()=>Cart,cart=>cart.items,{onDelete: 'CASCADE'})
    cart:Cart;

    @ManyToOne(()=>Product,product=>product.cartItems)
    product:Product;
}