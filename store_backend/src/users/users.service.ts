import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>
    ) { }

    async updateProfile(userId: number, data: any) {
        const { fullName, email } = data;
        const user = await this.userRepository.findOneBy({ id: userId });

        if (!user) {
            return { success: false, message: 'User not found' };
        }

        if (email !== user.email) {
            const existingUser = await this.userRepository.findOneBy({ email });
            if (existingUser) {
                return { success: false, message: 'Email already in use' };
            }
        }

        user.fullName = fullName;
        user.email = email;
        await this.userRepository.save(user);

        return {
            success: true,
            message: 'Profile updated successfully',
            user: { id: user.id, fullName: user.fullName, email: user.email }
        };
    }

    async changePassword(userId: number, data: any) {
        const { currentPassword, newPassword } = data;
        const user = await this.userRepository.findOneBy({ id: userId });

        if (!user) {
            return { success: false, message: 'User not found' };
        }

        if (user.password !== currentPassword) {
            return { success: false, message: 'Current password incorrect' };
        }

        user.password = newPassword;
        await this.userRepository.save(user);

        return {
            success: true,
            message: 'Password changed successfully'
        };
    }

    async getAllUsers() {
        return this.userRepository.find({
            select: ['id', 'fullName', 'email', 'role', 'createdAt']
        });
    }
}

