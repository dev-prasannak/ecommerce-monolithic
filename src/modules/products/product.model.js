import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Product name is required"],
            trim: true,
            maxlength: [100, "Product name cannot exceed 100 characters"]
        },

        description: {
            type: String,
            required: [true, "Product description is required"],
            trim: true,
            maxlength: [1000, "Description cannot exceed 1000 characters"]
        },

        price: {
            type: Number,
            required: [true, "Product price is required"],
            min: [0.01, "Price must be greater than zero"]
        },

        category: {
            type: String,
            required: [true, "Product category is required"],
            trim: true,
            lowercase: true
        },

        stock: {
            type: Number,
            required: true,
            default: 0,
            min: [0, "Stock cannot be negative"],
            validate: {
                validator: Number.isInteger,
                message: "Stock must be an integer"
            }
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// Frequently queried fields
productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ isActive: 1, category: 1, createdAt: -1 });

const Product = mongoose.model("Product", productSchema);

export default Product;

