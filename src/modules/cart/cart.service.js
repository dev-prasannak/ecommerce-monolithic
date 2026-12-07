import cartRepository from "./cart.repository.js";
import productRepository from "../products/product.repository.js";
import AppError from "../../utils/AppError.js";

const roundMoney = (value) => Math.round(value * 100) / 100;

class CartService {
    async getOrCreateCart(userId) {
        const existingCart = await cartRepository.findByUserId(userId);

        if (existingCart) {
            return existingCart;
        }

        return await cartRepository.createForUser(userId);
    }

    async getCart(userId) {
        const cart = await this.getOrCreateCart(userId);
        return await this.buildResponse(cart);
    }

    async addItem(userId, { productId, quantity }) {
        const product = await this.getAvailableProduct(productId);
        const cart = await this.getOrCreateCart(userId);

        const existingItem = cart.items.find(
            (item) => item.product.toString() === productId
        );

        const newQuantity = (existingItem?.quantity || 0) + quantity;

        if (newQuantity > 10) {
            throw new AppError(
                400,
                "MAX_QUANTITY_EXCEEDED",
                "Maximum quantity allowed is 100"
            );
        }

        this.ensureStock(product, newQuantity);

        if (existingItem) {
            existingItem.quantity = newQuantity;
        } else {
            cart.items.push({ product: product._id, quantity });
        }

        await cartRepository.save(cart);
        return await this.buildResponse(cart);
    }

    async updateItemQuantity(userId, productId, quantity) {
        const cart = await this.getOrCreateCart(userId);
        const item = this.findItemOrThrow(cart, productId);
        const product = await this.getAvailableProduct(productId);

        this.ensureStock(product, quantity);
        item.quantity = quantity;

        await cartRepository.save(cart);
        return await this.buildResponse(cart);
    }

    async removeItem(userId, productId) {
        const cart = await this.getOrCreateCart(userId);
        this.findItemOrThrow(cart, productId);

        cart.items = cart.items.filter(
            (item) => item.product.toString() !== productId
        );

        await cartRepository.save(cart);
        return await this.buildResponse(cart);
    }

    async clearCart(userId) {
        const cart = await this.getOrCreateCart(userId);
        cart.items = [];

        await cartRepository.save(cart);
        return await this.buildResponse(cart);
    }

    async getAvailableProduct(productId) {
        const product = await productRepository.findById(productId);

        if (!product || !product.isActive) {
            throw new AppError("Product not found", 404, {
                code: "PRODUCT_NOT_FOUND"
            });
        }

        return product;
    }

    ensureStock(product, requestedQuantity) {
        if (product.stock < requestedQuantity) {
            throw new AppError(
                `Only ${product.stock} item(s) available in stock`,
                409,
                { code: "INSUFFICIENT_STOCK" }
            );
        }
    }

    findItemOrThrow(cart, productId) {
        const item = cart.items.find(
            (cartItem) => cartItem.product.toString() === productId
        );

        if (!item) {
            throw new AppError("Item not found in cart", 404, {
                code: "CART_ITEM_NOT_FOUND"
            });
        }

        return item;
    }

    async buildResponse(cart) {
        await cartRepository.populateProducts(cart);

        const items = cart.items
            .filter((item) => item.product)
            .map((item) => ({
                productId: item.product._id,
                name: item.product.name,
                price: item.product.price,
                quantity: item.quantity,
                subtotal: roundMoney(item.product.price * item.quantity)
            }));

        return {
            items,
            totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
            totalAmount: roundMoney(
                items.reduce((sum, item) => sum + item.subtotal, 0)
            )
        };
    }
}

export default new CartService();

