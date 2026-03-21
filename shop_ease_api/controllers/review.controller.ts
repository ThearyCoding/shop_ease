import { Request, Response } from "express";

import Review from "../models/Review";

class ReviewController {
  getReviews = async (_req: Request, res: Response) => {
    const reviews = await Review.find();
    res.status(200).json(reviews);
  };

  createReview = async (req: Request, res: Response) => {
    try {
      const { product, user, rating, comment } = req.body;

      if (!product || !user || !rating) {
        return res.status(400).json({
          message: "Product, user, and rating are required.",
        });
      }

      const newReview = new Review({ product, user, rating, comment });
      const savedReview = await newReview.save();

      res.status(201).json(savedReview);
    } catch (error: any) {
      res.status(500).json({ message: "Error creating review", error });
    }
  };

  getReviewsByProduct = async (req: Request, res: Response) => {
    try {
      const { productId } = req.params;
      const reviews = await Review.find({ product: productId }).populate(
        "user",
        "name email"
      );

      if (!reviews || reviews.length === 0) {
        return res
          .status(404)
          .json({ message: "No reviews found for this product." });
      }

      res.status(200).json(reviews);
    } catch (error: any) {
      res.status(500).json({ message: "Error retrieving reviews", error });
    }
  };
}

export default new ReviewController();
