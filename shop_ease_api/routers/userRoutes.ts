import { Router } from "express";

import apiSecretMiddleware from "../middleware/apisecret.middleware";
import authMiddleware from "../middleware/auth.middlewar";
import userController from "../controllers/user.controller";

const userRouter = Router();

userRouter.post("/", authMiddleware, userController.syncCart);
userRouter.post("/register", userController.register);
userRouter.post("/login", userController.login);
userRouter.get("/", authMiddleware, apiSecretMiddleware, userController.getUsers);
userRouter.get("/profile", authMiddleware, userController.getProfile);
userRouter.delete("/", authMiddleware, userController.deleteUser);
userRouter.put("/", authMiddleware, userController.updateUser);

export default userRouter;
