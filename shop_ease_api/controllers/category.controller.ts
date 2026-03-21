import { Request, Response } from "express";
import mongoose from "mongoose";

import Category from "../models/Category";

class CategoryController {
  getCategories = async (_req: Request, res: Response) => {
    try {
      const categories = await Category.aggregate([
        {
          $lookup: {
            from: "products",
            let: { categoryId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: { $eq: ["$categoryId", "$$categoryId"] },
                },
              },
              { $count: "count" },
            ],
            as: "productStats",
          },
        },
        {
          $addFields: {
            totalProducts: {
              $ifNull: [{ $arrayElemAt: ["$productStats.count", 0] }, 0],
            },
          },
        },
        {
          $project: {
            productStats: 0,
            __v: 0,
          },
        },
      ]);

      res.json({
        success: true,
        count: categories.length,
        data: categories,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  };

  createCategory = async (req: Request, res: Response) => {
    try {
      const { name } = req.body;

      if (!name) {
        return res.status(400).json({
          success: false,
          message: "Category name is required",
        });
      }

      const categoryExisting = await Category.findOne({ name });
      if (categoryExisting) {
        return res.status(400).json({
          success: false,
          message: "Category already exists",
        });
      }

      const category = new Category({ ...req.body });
      const savedCategory = await category.save();

      res.status(201).json({
        success: true,
        message: "Category created successfully",
        data: savedCategory,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: "Internal server error",
        details: error.message,
      });
    }
  };

  updateCategory = async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          error: "Invalid category ID",
        });
      }

      const category = await Category.findOneAndUpdate({ _id: id }, req.body, {
        new: true,
        runValidators: true,
      });

      if (!category) {
        return res.status(404).json({
          success: false,
          error: "Category not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Category updated successfully",
        data: category,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: "Internal server error",
        details: error.message,
      });
    }
  };

  deleteCategory = async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          error: "Invalid category ID",
        });
      }

      const category = await Category.findOneAndDelete({ _id: id });

      if (!category) {
        return res.status(404).json({
          success: false,
          error: "Category not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Category deleted successfully",
        data: category,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: "Internal server error",
        details: error.message,
      });
    }
  };
}

export default new CategoryController();
