import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Cart } from 'src/cart/entities/cart.entity';
import { User } from 'src/users/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private userRepository:Repository<User>
    ){}

    async login(data){
        let {email,password}=data;
        const user = await this.userRepository.findOne({
            where:{email,password},
            relations:['cart']
        });
        if(user){
            return {
                success:true,
                message:"Logged in successfully",
                user:user
            }
        }else{
            return{
                success:false,
                message:"Email ou Password incorrect"
            }
        }
    }

    async signup(data){
        let {fullName,email,password}=data;

        const findUser = await this.userRepository.findOneBy({email:email});

        if(findUser){
            return {
                success:false,
                message:"Email already exist"
            }
        }else{
            const newCart = new Cart();
            const newUser=this.userRepository.create(
            {
                fullName:fullName,
                email:email,
                password:password,
                cart:newCart
            }
        );
            await this.userRepository.save(newUser);

            let {password:_password,...user}=newUser;
            return{
                success:true,
                message:"Signed up succesfully",
                user:newUser
            }
        }
    }
}
