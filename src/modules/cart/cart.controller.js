import cartService from "./cart.service.js";
import catchAsync from "../../utils/catchAsync.js";

class CartController {
    getCart = catchAsync(async (req, res) => {
        const cart = await cartService.getCart(req.user.id);

        res.status(200).json({
            success: true,
            data: cart
        });
    });

    addItem = catchAsync(async (req, res) => {
        const cart = await cartService.addItem(req.user.id, req.validated.body);

        res.status(201).json({
            success: true,
            message: "Item added to cart",
            data: cart
        });
    });

    updateItem = catchAsync(async (req, res) => {
        const cart = await cartService.updateItemQuantity(
            req.user.id,
            req.validated.params.productId,
            req.validated.body.quantity
        );

        res.status(200).json({
            success: true,
            message: "Cart updated",
            data: cart
        });
    });

    removeItem = catchAsync(async (req, res) => {
        const cart = await cartService.removeItem(
            req.user.id,
            req.validated.params.productId
        );

        res.status(200).json({
            success: true,
            message: "Item removed from cart",
            data: cart
        });
    });

    clearCart = catchAsync(async (req, res) => {
        const cart = await cartService.clearCart(req.user.id);

        res.status(200).json({
            success: true,
            message: "Cart cleared",
            data: cart
        });
    });
}

export default new CartController();

