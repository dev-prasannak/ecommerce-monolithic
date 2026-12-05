import orderRepository from "./order.repository.js";
import cartRepository from "../cart/cart.repository.js";
import productRepository from "../products/product.repository.js";
import AppError from "../../utils/AppError.js";
import logger from "../../logger/logger.js";

const roundMoney = (value) => Math.round(value * 100) / 100;

const ALLOWED_TRANSITIONS = {
    pending: ["paid", "cancelled"],
    paid: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: []
};

class OrderService {
    async createOrder(userId, { shippingAddress }) {
        const cart = await cartRepository.findByUserId(userId);

        if (!cart || cart.items.length === 0) {
            throw new AppError("Your cart is empty", 400, {
                code: "CART_EMPTY"
            });
        }

        const reservedItems = [];
        const orderItems = [];

        try {
            for (const cartItem of cart.items) {
                const product = await productRepository.decrementStock(
                    cartItem.product,
                    cartItem.quantity
                );

                if (!product) {
                    throw new AppError(
                        "One or more products are unavailable or out of stock",
                        409,
                        { code: "INSUFFICIENT_STOCK" }
                    );
                }

                reservedItems.push({
                    productId: cartItem.product,
                    quantity: cartItem.quantity
                });

                orderItems.push({
                    product: product._id,
                    name: product.name,
                    price: product.price,
                    quantity: cartItem.quantity,
                    subtotal: roundMoney(product.price * cartItem.quantity)
                });
            }
        } catch (error) {
            await this.releaseStock(reservedItems);
            throw error;
        }

        const totalAmount = roundMoney(
            orderItems.reduce((sum, item) => sum + item.subtotal, 0)
        );

        let order;

        try {
            order = await orderRepository.create({
                user: userId,
                items: orderItems,
                shippingAddress,
                totalAmount
            });
        } catch (error) {
            await this.releaseStock(reservedItems);
            throw error;
        }

        cart.items = [];
        await cartRepository.save(cart);

        logger.info(
            { orderId: order._id, userId },
            "Order created successfully"
        );

        return this.formatOrder(order);
    }

    async getMyOrders(userId, { page, limit }) {
        const skip = (page - 1) * limit;

        const { orders, total } = await orderRepository.findByUser(userId, {
            skip,
            limit
        });

        return {
            orders: orders.map((order) => this.formatOrder(order)),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        };
    }

    async getOrderById(currentUser, orderId) {
        const order = await this.getOrderForUser(currentUser, orderId);
        return this.formatOrder(order);
    }

    async cancelOrder(currentUser, orderId) {
        const order = await this.getOrderForUser(currentUser, orderId);

        if (currentUser.role !== "admin" && order.status !== "pending") {
            throw new AppError("Only pending orders can be cancelled", 400, {
                code: "CANNOT_CANCEL_ORDER"
            });
        }

        return await this.changeStatus(order, "cancelled");
    }

    async updateOrderStatus(orderId, nextStatus) {
        const order = await this.findOrderOrThrow(orderId);
        return await this.changeStatus(order, nextStatus);
    }

    async changeStatus(order, nextStatus) {
        const allowedNext = ALLOWED_TRANSITIONS[order.status];

        if (!allowedNext.includes(nextStatus)) {
            throw new AppError(
                `Cannot change status from ${order.status} to ${nextStatus}`,
                400,
                { code: "INVALID_STATUS_TRANSITION" }
            );
        }

        if (nextStatus === "cancelled") {
            await this.releaseStock(
                order.items.map((item) => ({
                    productId: item.product,
                    quantity: item.quantity
                }))
            );
        }

        order.status = nextStatus;
        await orderRepository.save(order);

        logger.info(
            { orderId: order._id, status: nextStatus },
            "Order status updated"
        );

        return this.formatOrder(order);
    }

    async getOrderForUser(currentUser, orderId) {
        const order = await this.findOrderOrThrow(orderId);

        const isOwner = order.user.toString() === currentUser.id;
        const isAdmin = currentUser.role === "admin";

        // Return 404 for other users' orders so their existence isn't revealed.
        if (!isOwner && !isAdmin) {
            throw new AppError("Order not found", 404, {
                code: "ORDER_NOT_FOUND"
            });
        }

        return order;
    }

    async findOrderOrThrow(orderId) {
        const order = await orderRepository.findById(orderId);

        if (!order) {
            throw new AppError("Order not found", 404, {
                code: "ORDER_NOT_FOUND"
            });
        }

        return order;
    }

    async releaseStock(items) {
        await Promise.all(
            items.map((item) =>
                productRepository.incrementStock(item.productId, item.quantity)
            )
        );
    }

    formatOrder(order) {
        return {
            id: order._id,
            items: order.items.map((item) => ({
                productId: item.product,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                subtotal: item.subtotal
            })),
            totalAmount: order.totalAmount,
            status: order.status,
            shippingAddress: order.shippingAddress,
            createdAt: order.createdAt
        };
    }
}

export default new OrderService();

