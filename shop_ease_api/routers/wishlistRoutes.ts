import { Router } from "express";

import authMiddleware from "../middleware/auth.middlewar";
import wishlistController from "../controllers/wishlist.controller";

const wishlistRouter = Router();

wishlistRouter.use(authMiddleware);

wishlistRouter.get("/", wishlistController.getWishlist);
wishlistRouter.post("/", wishlistController.addProduct);
wishlistRouter.delete("/:productId", wishlistController.removeProduct);

export default wishlistRouter;
