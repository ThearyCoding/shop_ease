import { Router } from "express";

import productController from "../controllers/product.controller";

const productRouter = Router();

productRouter.get("/", productController.getProducts);
productRouter.get("/category/:categoryId", productController.getProductsByCategory);
productRouter.post(
  "/",
  productController.upload.array("images"),
  productController.createProduct
);
productRouter.delete("/:id", productController.deleteProduct);
productRouter.put("/:id", productController.updateProduct);
productRouter.get("/my-products", productController.getMyProducts);

export default productRouter;
