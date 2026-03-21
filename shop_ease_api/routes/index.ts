import { Application } from "express";

import authMiddleware from "../middleware/auth.middlewar";
import brandRouter from "../routers/brand.routes";
import cartRouter from "../routers/cartRoutes";
import categoryRouter from "../routers/categoryRoutes";
import orderRouter from "../routers/orderRoutes";
import productRouter from "../routers/productRoutes";
import reviewRouter from "../routers/reviewRoutes";
import userRouter from "../routers/userRoutes";
import wishlistRouter from "../routers/wishlistRoutes";

export const registerRoutes = (app: Application) => {
  app.use("/api/products", productRouter);
  app.use("/api/categories", categoryRouter);
  app.use("/api/users", userRouter);
  app.use("/api/orders", authMiddleware, orderRouter);
  app.use("/api/carts", cartRouter);
  app.use("/api/reviews", authMiddleware, reviewRouter);
  app.use("/api/wishlists", wishlistRouter);
  app.use("/api/brands", brandRouter);
};
