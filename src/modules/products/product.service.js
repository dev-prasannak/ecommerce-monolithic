import productRepository from "./product.repository.js";
import AppError from "../../utils/AppError.js";

class ProductService {
    async createProduct(productData) {
        const product = await productRepository.create(productData);

        return product;
    }

    async getAllProducts({ page = 1, limit = 10 } = {}) {
        const skip = (page - 1) * limit;
        const products = await productRepository.findAll({ skip, limit });

        return products;
    }

    async getProductById(productId) {
        const product = await productRepository.findById(productId);

        if (!product) {
            throw new AppError("Product not found", 404, {
                code: "PRODUCT_NOT_FOUND"
            });
        }

        return product;
    }

    async updateProduct(productId, updateData) {
        const product = await productRepository.updateById(
            productId,
            updateData
        );

        if (!product) {
            throw new AppError("Product not found", 404, {
                code: "PRODUCT_NOT_FOUND"
            });
        }

        return product;
    }

    async deleteProduct(productId) {
        const product = await productRepository.deactivateById(productId);

        if (!product) {
            throw new AppError("Product not found", 404, {
                code: "PRODUCT_NOT_FOUND"
            });
        }

        return product;
    }
}

export default new ProductService();

