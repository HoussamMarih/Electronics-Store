import { CartItem } from "src/cart/entities/cartItem.entity";
import { OrderItem } from "src/orders/entities/orderItem.entity";
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";


@Entity()
export class Product{
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column('decimal')
  price: number;

  @Column()
  stock: number;

  @Column()
  category: string;

  @Column({ nullable: true })
  image: string;

  @OneToMany(() => CartItem, item => item.product)
  cartItems: CartItem[];

  @OneToMany(() => OrderItem, item => item.product)
  orderItems: OrderItem[];

}