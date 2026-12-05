import Order from "./order.model.js";

class OrderRepository {
    async create(orderData) {
        return await Order.create(orderData);
    }

    async findById(orderId) {
        return await Order.findById(orderId);
    }

    async findByUser(userId, { skip, limit }) {
        const [orders, total] = await Promise.all([
            Order.find({ user: userId })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Order.countDocuments({ user: userId })
        ]);

        return { orders, total };
    }

    async save(order) {
        return await order.save();
    }
}

export default new OrderRepository();

