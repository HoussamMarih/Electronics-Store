import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post('update/:id')
    updateProfile(@Param('id') id: number, @Body() data: any) {
        return this.usersService.updateProfile(id, data);
    }

    @Post('change-password/:id')
    changePassword(@Param('id') id: number, @Body() data: any) {
        return this.usersService.changePassword(id, data);
    }

    @Get('all')
    getAllUsers() {
        return this.usersService.getAllUsers();
    }
}
