import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
    constructor(
        private readonly productService: ProductsService
    ) { }

    @Get('allProducts')
    getAllProducts() {
        return this.productService.getAllProducts();
    }

    @Post('byName')
    getProductByName(@Body('name') name) {
        return this.productService.getProductByName(name);
    }

    @Post('byCategory')
    getProductByCategory(@Body('category') category) {
        return this.productService.getProductByCategory(category);
    }

    @Post('byPrice')
    getProductByPrice(@Body() data) {
        return this.productService.getProductByPrice(data);
    }
    @Post('filter')
    getFilteredProducts(@Body() filters) {
        return this.productService.getFilteredProducts(filters);
    }

    @Post('create')
    createProduct(@Body() data) {
        return this.productService.createProduct(data);
    }

    @Post('update/:id')
    updateProduct(@Param('id') id, @Body() data) {
        return this.productService.updateProduct(id, data);
    }

    @Post('delete/:id')
    deleteProduct(@Param('id') id) {
        return this.productService.deleteProduct(id);
    }
}
