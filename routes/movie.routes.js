import express from "express";

import Movie from "../models/Movie.js";
import Actor from "../models/Actor.js";
import Review from "../models/Review.js";

import checkAuth from "../middleware/checkAuth.js";
import validateBody from "../middleware/validateBody.js";
import validateObjectId from "../middleware/validateObjectId.js";
import { uploadSingle } from "../middleware/upload.js";

import {createMovieSchema,updateMovieSchema} from "../validation-schemas/movie.schema.js";

import {createReviewSchema } from "../validation-schemas/review.schema.js";

export const movieRouter = express.Router();

movieRouter.get("/", async (req, res) => {
  const { search, actor } = req.query;

  const movies = await Movie.searchMovies(
    typeof search === "string" ? search : "",
    typeof actor === "string" ? actor : ""
  );

  return res.status(200).json({
    data: movies,
  });
});


movieRouter.get("/:id",validateObjectId(),async (req, res) => {
    const movie = await Movie.findById(req.params.id)
      .populate("actors")
      .populate({
        path: "reviews",
        populate: {
          path: "user",
          select: "username image",
        },
      });

    if (!movie) {
      return res.status(404).json({
        error: "movie not found",
      });
    }

    return res.status(200).json({
      data: movie,
    });
  }
);


movieRouter.post("/",checkAuth,uploadSingle("image"),validateBody(createMovieSchema),async (req, res) => {
    const movie = await Movie.create({
      ...req.body,
      image: req.file?.filename || null,
    });

    return res.status(201).json({
      message: "movie created successfully",
      data: movie,
    });
  }
);

movieRouter.patch("/:id",checkAuth,validateObjectId(),uploadSingle("image"),validateBody(updateMovieSchema),async (req, res) => {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({
        error: "movie not found",
      });
    }
    Object.assign(movie, req.body);

    if (req.file) {
      movie.image = req.file.filename;
    }

    await movie.save();

    return res.status(200).json({
      message: "movie updated successfully",
      data: movie,
    });
  }
);

movieRouter.delete("/:id",checkAuth,validateObjectId(),async (req, res) => {
    const movie = await Movie.findByIdAndDelete(req.params.id);

    if (!movie) {
      return res.status(404).json({
        error: "movie not found",
      });
    }

    return res.status(200).json({
      message: "movie deleted successfully",
    });
  }
);


movieRouter.post("/:id/reviews",checkAuth,validateObjectId(),validateBody(createReviewSchema),async (req, res) => {
    const movie = await Movie.findById(req.params.id);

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
