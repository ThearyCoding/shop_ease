import { Request, Response } from "express";

import User from "../models/User";
import Wishlist from "../models/Wishlist";

class WishlistController {
  getWishlist = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      const wishlist = await Wishlist.findOne({ user: userId }).populate(
        "products"
      );

      if (!wishlist) {
        return res.status(404).json({ message: "Wishlist not found" });
      }

      if (wishlist.products.length === 0) {
        return res.status(200).json({ message: "Wishlist is empty" });
      }

      res.status(200).json(wishlist);
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Error fetching wishlist", error: error.message });
    }
  };

  addProduct = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      const { productId } = req.body;

      if (!productId) {
        return res.status(400).json({ message: "Product ID is required" });
      }

      let wishlist = await Wishlist.findOne({ user: userId });

      if (!wishlist) {
        wishlist = new Wishlist({ user: userId, products: [productId] });
      } else if (
        !wishlist.products.some((product: any) => product.toString() === productId)
      ) {
        wishlist.products.push(productId);
      }

      const savedWishlist = await wishlist.save();

      await User.findByIdAndUpdate(
        userId,
        { wishlist: savedWishlist._id },
        { new: true }
      );

      res.status(201).json(savedWishlist);
    } catch (error: any) {
      res.status(500).json({
        message: "Error adding product to wishlist",
        error: error.message,
      });
    }
  };

  removeProduct = async (req: Request, res: Response) => {
    try {
      const userId = req.user?.id;
      const { productId } = req.params;

      const wishlist = await Wishlist.findOne({ user: userId });

      if (!wishlist) {
        return res.status(404).json({ message: "Wishlist not found" });
      }

      wishlist.products = wishlist.products.filter(
        (product: any) => product.toString() !== productId
      );

      const savedWishlist = await wishlist.save();

      res.status(200).json({
        message: "Product removed from wishlist",
        data: savedWishlist,
      });
    } catch (error: any) {
      res.status(500).json({
        message: "Error removing product from wishlist",
        error: error.message,
      });
    }
  };
}

export default new WishlistController();
