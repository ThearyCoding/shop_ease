import { Request, Response } from "express";

import Cart from "../models/Cart";
import Order from "../models/Order";
import Product from "../models/Product";

class OrderController {
  placeOrder = async (req: Request, res: Response) => {
    try {
      const { userId, items, shippingAddress, latitude, longitude } = req.body;

      const newOrder = new Order({
        user: userId,
        items,
        totalAmount: items.reduce(
          (acc: number, item: any) => acc + item.price * item.quantity,
          0
        ),
        shippingAddress,
        status: "pending",
        riderLocation: { type: "Point", coordinates: [longitude, latitude] },
      });

      const savedOrder = await newOrder.save();
      await Cart.deleteMany({ user: userId });

      res.status(201).json({
        message: "Order placed successfully",
        orderId: savedOrder._id,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  updateRiderLocation = async (req: Request, res: Response) => {
    const { orderId } = req.params;
    const { longitude, latitude } = req.body;

    try {
      const order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      order.riderLocation = {
        type: "Point",
        coordinates: [longitude, latitude],
      };
      await order.save();

      res
        .status(200)
        .json({ message: "Rider location updated successfully", order });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  trackOrder = async (req: Request, res: Response) => {
    try {
      const order = await Order.findById(req.params.orderId);

      if (!order) {
        return res.status(404).json({ error: "Order not found." });
      }

      res.status(200).json({
        success: true,
        location: order.riderLocation,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  deleteOrder = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      const orderId = req.params.orderId;

      const order = await Order.findOne({ _id: orderId, user: userId });

      if (!order) {
        return res.status(404).json({
          error:
            "Order not found or you do not have permission to delete this order.",
        });
      }

      await order.deleteOne();
      res.status(200).json({ message: "Order deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  cancelOrder = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      const orderId = req.params.orderId;

      const order = await Order.findOne({ _id: orderId, user: userId });

      if (!order) {
        return res.status(404).json({
          error:
            "Order not found or you do not have permission to cancel this order.",
        });
      }

      if (["complete", "shipped", "delivered"].includes(order.status)) {
        return res.status(400).json({
          error: "This order cannot be cancelled at its current status.",
        });
      }

      order.status = "cancelled";
      await order.save();

      res.status(200).json({ message: "Order cancelled successfully", order });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  createOrder = async (req: Request, res: Response) => {
    try {
      const { items, shippingAddress } = req.body;
      const userId = req.user?.id;

      if (!items || !Array.isArray(items) || items.length === 0) {
        return res
          .status(400)
          .json({ error: "Items are required and must be a non-empty array." });
      }

      if (!shippingAddress) {
        return res.status(400).json({ error: "Shipping address is required." });
      }

      const productIds = items.map((item: any) => item.product);
      const products = await Product.find({ _id: { $in: productIds } });

      if (products.length !== items.length) {
        return res.status(404).json({ error: "One or more products not found." });
      }

      let totalAmount = 0;
      const orderItems = items.map((item: any) => {
        const product = products.find((p: any) => p._id.toString() === item.product);
        const quantity = item.quantity || 1;

        totalAmount += product.price * quantity;

        return {
          product: product._id,
          quantity,
          price: product.price,
        };
      });

      const order = new Order({
        user: userId,
        items: orderItems,
        totalAmount,
        shippingAddress,
      });

      const savedOrder = await order.save();
      res
        .status(201)
        .json({ message: "Order created successfully", data: savedOrder });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  getOrders = async (_req: Request, res: Response) => {
    try {
      const orders = await Order.find()
        .populate("user", "name email")
        .populate("items.product", "name price category");

      res.status(200).json({
        success: true,
        orders,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };
}

export default new OrderController();
