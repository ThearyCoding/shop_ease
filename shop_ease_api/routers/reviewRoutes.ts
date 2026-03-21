import { Router } from "express";

import reviewController from "../controllers/review.controller";

const reviewRouter = Router();

reviewRouter.get("/", reviewController.getReviews);
reviewRouter.post("/", reviewController.createReview);
reviewRouter.get("/:productId", reviewController.getReviewsByProduct);

export default reviewRouter;
