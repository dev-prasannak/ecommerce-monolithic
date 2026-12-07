import Product from "./product.model.js";

class ProductRepository {
    async create(productData) {
        return await Product.create(productData);
    }

    async findAll({ skip = 0, limit = 10 } = {}) {
        return await Product.find({ isActive: true })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();
    }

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
            { _id: productId, isActive: true, stock: { $gte: quantity } },
            { $inc: { stock: -quantity } },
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

