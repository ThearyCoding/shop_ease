import { Router } from "express";

import orderController from "../controllers/order.controller";

const orderRouter = Router();

orderRouter.post("/place-order", orderController.placeOrder);
orderRouter.patch("/:orderId/update-location", orderController.updateRiderLocation);
orderRouter.get("/:orderId/track", orderController.trackOrder);
orderRouter.delete("/:orderId", orderController.deleteOrder);
orderRouter.patch("/:orderId/cancel", orderController.cancelOrder);
orderRouter.post("/", orderController.createOrder);
orderRouter.get("/", orderController.getOrders);

export default orderRouter;
