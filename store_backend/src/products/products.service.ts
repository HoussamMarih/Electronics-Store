import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './product.entity';
import { Between, In, Like, Repository } from 'typeorm';
import { error } from 'console';

@Injectable()
export class ProductsService {
    constructor(
        @InjectRepository(Product)
        private productRepository: Repository<Product>
    ) { }

    async getAllProducts() {
        try {
            const products = await this.productRepository.find();
            return {
                products: products
            }
        } catch (e) {
            console.log(e);
            throw e;
        }
    }

    async getProductByName(name: string) {
        const products = await this.productRepository.find({
            where: {
                title: Like(`%${name}%`)
            }
        });
        return {
            success: true,
            products
        };
    }

    async getProductByPrice(data) {
        let { min, max } = data;
        try {
            const products = await this.productRepository.find({
                where: {
                    price: Between(min, max)
                }
            })
            return {
                success: true,
                products
            }
        } catch (e) {
            console.log(e);
            throw e;
        }
    }

    async getProductByCategory(category: string) {
        try {
            const products = await this.productRepository.find({
                where: {
                    category: Like(`%${category}%`)
                }
            })
            return {
                success: true,
                products
            }
        } catch (e) {
            console.log(e);
            throw e;
        }
    }

    async getFilteredProducts(filters: any) {
        let { name, categories, minPrice, maxPrice } = filters;
        let where: any = {};

        if (name) {
            where.title = Like(`%${name}%`);
        }

        if (categories && categories.length > 0) {
            where.category = In(categories);
        }

        if (minPrice !== undefined && maxPrice !== undefined && minPrice !== "" && maxPrice !== "") {
            where.price = Between(Number(minPrice), Number(maxPrice));
        }

        try {
            const products = await this.productRepository.find({
                where: where
            });
            return {
                success: true,
                products
            };
        } catch (e) {
            console.error(e);
            throw e;
        }
    }

    async createProduct(data: any) {
        try {
            const product = this.productRepository.create(data);
            await this.productRepository.save(product);
            return { success: true, message: 'Product created successfully', product };
        } catch (e) {
            console.error(e);
            return { success: false, message: 'Failed to create product' };
        }
    }

    async updateProduct(id, data) {
        try {
            await this.productRepository.update(id, data);
            const updatedProduct = await this.productRepository.findOneBy({ id });
            return { success: true, message: 'Product updated successfully', product: updatedProduct };
        } catch (e) {
            console.error(e);
            return { success: false, message: 'Failed to update product' };
        }
    }

    async deleteProduct(id) {
        try {
            await this.productRepository.delete(id);
            return { success: true, message: 'Product deleted successfully' };
        } catch (e) {
            console.error(e);
            return { success: false, message: 'Failed to delete product' };
        }
    }
}
