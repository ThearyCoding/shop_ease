import { Router } from "express";
import multer from "multer";

import brandController from "../controllers/brand.controller";
import authMiddleware from "../middleware/auth.middlewar";

const brandRouter = Router();
const upload = multer();

brandRouter.use(authMiddleware);

brandRouter.get("/", brandController.getBrands);
brandRouter.get("/:id", brandController.getBrandById);
brandRouter.post("/", upload.single("image"), brandController.createBrand);
brandRouter.put("/:id", upload.single("image"), brandController.updateBrand);
brandRouter.delete("/:id", brandController.deleteBrand);

export default brandRouter;
