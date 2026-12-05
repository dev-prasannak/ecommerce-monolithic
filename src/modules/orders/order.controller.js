import orderService from "./order.service.js";
import catchAsync from "../../utils/catchAsync.js";

class OrderController {
    createOrder = catchAsync(async (req, res) => {
        const order = await orderService.createOrder(
            req.user.id,
            req.validated.body
        );

        res.status(201).json({
            success: true,
            message: "Order placed successfully",
            data: order
        });
    });

    getMyOrders = catchAsync(async (req, res) => {
        const result = await orderService.getMyOrders(
            req.user.id,
            req.validated.query
        );

        res.status(200).json({
            success: true,
            data: result
        });
    });

    getOrderById = catchAsync(async (req, res) => {
        const order = await orderService.getOrderById(
            req.user,
            req.validated.params.id
        );

        res.status(200).json({
            success: true,
            data: order
        });
    });

    cancelOrder = catchAsync(async (req, res) => {
        const order = await orderService.cancelOrder(
            req.user,
            req.validated.params.id
        );

        res.status(200).json({
            success: true,
            message: "Order cancelled",
            data: order
        });
    });

    updateOrderStatus = catchAsync(async (req, res) => {
        const order = await orderService.updateOrderStatus(
            req.validated.params.id,
            req.validated.body.status
        );

        res.status(200).json({
            success: true,
            message: "Order status updated",
            data: order
        });
    });
}

export default new OrderController();

