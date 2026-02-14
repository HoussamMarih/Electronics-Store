import { User } from "src/users/user.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { OrderItem } from "./orderItem.entity";


@Entity()
export class Order{
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, user => user.orders)
    user: User;

    @OneToMany(() => OrderItem, item => item.order, {cascade: true})
    items: OrderItem[];

    @Column('decimal')
    total: number;

    @Column({ default: 'PENDING' })
    status:string;

    @CreateDateColumn()
    createdAt: Date;
}