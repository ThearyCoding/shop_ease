import { Router } from "express";

import authMiddleware from "../middleware/auth.middlewar";
import cartController from "../controllers/cart.controller";

const cartRouter = Router();

cartRouter.use(authMiddleware);

cartRouter.post("/", cartController.addToCart);
cartRouter.get("/", cartController.getCart);
cartRouter.patch("/items/:itemId", cartController.updateCartItemQuantity);
cartRouter.delete("/", cartController.clearCart);
cartRouter.delete("/items/:itemId", cartController.removeCartItem);

export default cartRouter;
