import Product from "./product.model.js";
import { env } from "../../config/env.js";

class ProductRepository {
    async create(productData) {
        return await Product.create(productData);
    }

    // Read from secondary when available
    async findAll({ skip = 0, limit = 10 }) {
        return await Product.find({ isActive: true })
            .read(env.MONGO_READ_PREFERENCE)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();
    }

    // Primary read: useful when reading before an update
    async findById(productId) {
        return await Product.findOne({
            _id: productId,
            isActive: true
        }).lean();
    }

    async updateById(productId, updateData) {
        return await Product.findOneAndUpdate(
            {
                _id: productId,
                isActive: true
            },
            updateData,
            {
                new: true,
                runValidators: true
            }
        ).lean();
    }

    async deactivateById(productId) {
        return await Product.findOneAndUpdate(
            {
                _id: productId,
                isActive: true
            },
            {
                isActive: false
            },
            {
                new: true
            }
        ).lean();
    }

    async decrementStock(productId, quantity) {
        return await Product.findOneAndUpdate(
            {
                _id: productId,
                isActive: true,
                stock: { $gte: quantity }
            },
            {
                $inc: { stock: -quantity }
            },
            { new: true }
        ).lean();
    }

    async incrementStock(productId, quantity) {
        return await Product.updateOne(
            { _id: productId },
            { $inc: { stock: quantity } }
        );
    }
}

export default new ProductRepository();

