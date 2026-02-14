import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Order } from "./order.entity";
import { Product } from "src/products/product.entity";


@Entity()
export class OrderItem{
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Order, order => order.items, {
        onDelete: 'CASCADE',
    })
    order: Order;

    @ManyToOne(() => Product, product => product.orderItems)
    product: Product;

    @Column()
    quantity: number;

    @Column('decimal', { precision: 10, scale: 2 })
    price: number;
}