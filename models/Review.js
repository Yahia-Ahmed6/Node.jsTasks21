import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    number: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
    },
    comment: {
      type: String,
      default: "",
    },
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Movie",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { versionKey: false },
  }
);
reviewSchema.statics.findByMovie = function (movieId) {
  return this.find({
    movie: movieId,
  }).populate("user", "username image");
};

reviewSchema.statics.findByUser = function (userId) {
  return this.find({
    user: userId,
  }).populate("movie", "title year image");
};

const Review = mongoose.model("Review", reviewSchema);

export default Review;