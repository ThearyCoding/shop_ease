import { Request, Response } from "express";
import mongoose from "mongoose";
import streamifier from "streamifier";

import cloudinary from "../config/cloudinary";
import Brand from "../models/Brand";

class BrandController {
  private uploadFromBuffer(buffer: Buffer) {
    return new Promise<any>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { resource_type: "image" },
        (error, result) => {
          if (error) {
            reject(error);
            return;
          }

          resolve(result);
        }
      );

      streamifier.createReadStream(buffer).pipe(uploadStream);
    });
  }

  createBrand = async (req: Request, res: Response) => {
    try {
      let imageUrl: string | undefined;

      if (req.file) {
        const uploadResult = await this.uploadFromBuffer(req.file.buffer);
        imageUrl = uploadResult.secure_url;
      }

      const brand = new Brand({
        ...req.body,
        createdBy: req.user?.id,
        image: imageUrl,
      });

      const savedBrand = await brand.save();
      res.status(201).json({ success: true, data: savedBrand });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  getBrands = async (req: Request, res: Response) => {
    try {
      const userId = new mongoose.Types.ObjectId(req.user?.id);

      const brandsWithProductCount = await Brand.aggregate([
        { $match: { createdBy: userId } },
        {
          $lookup: {
            from: "products",
            let: { brandId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ["$brand", "$$brandId"] },
                      { $eq: ["$createdBy", userId] },
                    ],
                  },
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
            createdBy: 0,
            __v: 0,
          },
        },
      ]);

      res.status(200).json({ success: true, data: brandsWithProductCount });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  getBrandById = async (req: Request, res: Response) => {
    try {
      const brand = await Brand.findOne({
        _id: req.params.id,
        createdBy: req.user?.id,
      });

      if (!brand) {
        return res.status(404).json({ error: "Brand not found" });
      }

      res.status(200).json({ success: true, data: brand });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };

  updateBrand = async (req: Request, res: Response) => {
    try {
      const updatedData: Record<string, unknown> = { ...req.body };

      if (req.file) {
        const uploadResult = await this.uploadFromBuffer(req.file.buffer);
        updatedData.image = uploadResult.secure_url;
      }

      const brand = await Brand.findOneAndUpdate(
        { _id: req.params.id, createdBy: req.user?.id },
        updatedData,
        { new: true, runValidators: true }
      );

      if (!brand) {
        return res.status(404).json({ error: "Brand not found" });
      }

      res.status(200).json({ success: true, data: brand });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  deleteBrand = async (req: Request, res: Response) => {
    try {
      const brand = await Brand.findOneAndDelete({
        _id: req.params.id,
        createdBy: req.user?.id,
      });

      if (!brand) {
        return res.status(404).json({ error: "Brand not found" });
      }

      res
        .status(200)
        .json({ success: true, message: "Brand deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  };
}

export default new BrandController();
