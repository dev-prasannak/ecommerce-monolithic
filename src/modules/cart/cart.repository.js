import Cart from "./cart.model.js";

class CartRepository {
    async findByUserId(userId) {
        return await Cart.findOne({ user: userId });
    }

    async createForUser(userId) {
        return await Cart.findOneAndUpdate(
            { user: userId },
            {
                $setOnInsert: {
                    user: userId,
                    items: [],
                },
            },
            {
                upsert: true,
                new: true,
            }
        );
    }

    async populateProducts(cart) {
        return await cart.populate(
            "items.product",
            "name price stock isActive"
        );
    }

    async save(cart) {
        return await cart.save();
    }
}

export default new CartRepository();

