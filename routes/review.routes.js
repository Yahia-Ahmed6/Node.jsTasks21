import express from "express";

import Review from "../models/Review.js";
import Movie from "../models/Movie.js";

import checkAuth from "../middleware/checkAuth.js";
import validateBody from "../middleware/validateBody.js";
import validateObjectId from "../middleware/validateObjectId.js";

import {createReviewSchema,updateReviewSchema} from "../validation-schemas/review.schema.js";

export const reviewRouter = express.Router();

reviewRouter.get("/my", checkAuth, async (req, res) => {
  const userId = req.user._id ?? req.user.id;
  const reviews = await Review.findByUser(userId);

  return res.status(200).json({
    data: reviews,
  });
});

reviewRouter.post("/:movieId",checkAuth,validateObjectId("movieId"),validateBody(createReviewSchema),async (req, res) => {
    const movie = await Movie.findById(req.params.movieId);

    if (!movie) {
      return res.status(404).json({
        error: "movie not found",
      });
    }

    const userId = req.user._id ?? req.user.id;

    const review = await Review.create({
      ...req.body,
      movie: movie._id,
      user: userId,
    });

    return res.status(201).json({
      message: "review added successfully",
      data: review,
    });
  }
);

reviewRouter.patch("/:id",checkAuth,validateObjectId(),validateBody(updateReviewSchema),async (req, res) => {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        error: "review not found",
      });
    }

    const userId = req.user._id ?? req.user.id;
    if (review.user.toString() !== userId.toString()) {
      return res.status(403).json({
        error: "you are not authorized to update this review",
      });
    }

    Object.assign(review, req.body);
    await review.save();

    return res.status(200).json({
      message: "review updated successfully",
      data: review,
    });
  }
);

reviewRouter.delete("/:id",checkAuth,validateObjectId(),async (req, res) => {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        error: "review not found",
      });
    }

    const userId = req.user._id ?? req.user.id;
    if (review.user.toString() !== userId.toString()) {
      return res.status(403).json({
        error: "you are not authorized to delete this review",
      });
    }

    await review.deleteOne();

    return res.status(200).json({
      message: "review deleted successfully",
    });
  }
);
