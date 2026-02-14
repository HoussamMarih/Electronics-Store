import { User } from "src/users/user.entity";
import { Entity, JoinColumn, OneToMany, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { CartItem } from "./cartItem.entity";


@Entity()
export class Cart{
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(()=>User,user=>user.cart)
    @JoinColumn()
    user:User;

    @OneToMany(() => CartItem, item => item.cart, {cascade: true})
    items: CartItem[];

}