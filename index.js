import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";

import { connectDB } from "./db/index.js";
import { actorRouter } from "./routes/actor.routes.js";
import { pagesRouter } from "./routes/pages.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { movieRouter } from "./routes/movie.routes.js";
import { reviewRouter } from "./routes/review.routes.js";

import "./models/User.js";
import "./models/Session.js";
import "./models/Actor.js";
import "./models/Movie.js";
import "./models/Review.js";

const app = express();

await connectDB();

console.log("All models loaded successfully!");

app.use((req, res, next) => {
  console.log(new Date().toLocaleString(), req.method, req.url);
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/uploads", express.static("uploads"));

app.use(["/auth", "/api"], (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(500).json({
      error: "Database not connected. Ensure MONGODB_URI is set and your Atlas IP whitelist allows access (0.0.0.0/0).",
    });
  }
  next();
});
app.use("/auth", authRouter);
app.use("/api/actors", actorRouter);
app.use("/api/movies", movieRouter);
app.use("/api/reviews", reviewRouter);
app.use(["/auth", "/api"], (req, res) => {return res.status(404).json({ error: "route not found" });});

app.use(pagesRouter);

app.use((err, req, res, next) => {
  console.log("err", err);

  res.status(500).json({
    error: "something went wrong",
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`listening on port ${PORT}`);
});
