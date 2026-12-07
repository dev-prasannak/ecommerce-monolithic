import productService from "./product.service.js";
import catchAsync from "../../utils/catchAsync.js";

class ProductController {
    createProduct = catchAsync(async (req, res) => {
        const product = await productService.createProduct(req.validated.body);

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            data: product
        });
    });

    getAllProducts = catchAsync(async (req, res) => {
        const products = await productService.getAllProducts(
            req.validated.query
        );

        res.status(200).json({
            success: true,
            data: products
        });
    });

    getProductById = catchAsync(async (req, res) => {
        const { id } = req.validated.params;

        const product = await productService.getProductById(id);

        res.status(200).json({
            success: true,
            data: product
        });
    });

    updateProduct = catchAsync(async (req, res) => {
        const { id } = req.validated.params;

        const product = await productService.updateProduct(
            id,
            req.validated.body
        );

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            data: product
        });
    });

    deleteProduct = catchAsync(async (req, res) => {
        const { id } = req.validated.params;

        const product = await productService.deleteProduct(id);

        res.status(200).json({
            success: true,
            message: "Product deactivated successfully",
            data: {
                id: product._id,
                isActive: product.isActive
            }
        });
    });
}

export default new ProductController();

