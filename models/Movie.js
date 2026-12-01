import mongoose from "mongoose";

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    year: {
      type: Number,
      required: true,
      min: 1888,
      max: 2100,
    },
    genres: {
      type: [String],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    trailerLink: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      default: null,
    },
    director: {
      type: String,
      required: true,
      trim: true,
    },
    actors: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Actor",
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true },
    id: false,
  }
);
movieSchema.virtual("reviews", {
  ref: "Review",
  localField: "_id",
  foreignField: "movie",
});

movieSchema.statics.searchMovies = function (search = "",actor = ""){
  const filter = {};
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.title = {
      $regex: escaped,
      $options: "i",
    };
  }
  if (actor) {
    filter.actors = actor;
  }
  return this.find(filter).populate("actors");
};

movieSchema.post("findOneAndDelete", async function (movie) {
  if (movie) {
    await mongoose.model("Review").deleteMany({
      movie: movie._id,
    });
  }
});

const Movie = mongoose.model("Movie", movieSchema);

export default Movie;
