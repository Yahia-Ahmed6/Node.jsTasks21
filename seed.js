import "dotenv/config";
import mongoose from "mongoose";

import { connectDB } from "./db/index.js";
import User from "./models/User.js";
import Session from "./models/Session.js";
import Actor from "./models/Actor.js";
import Movie from "./models/Movie.js";
import Review from "./models/Review.js";

async function seed() {
  await connectDB();

  await Promise.all([
    Review.deleteMany({}),
    Movie.deleteMany({}),
    Actor.deleteMany({}),
    Session.deleteMany({}),
    User.deleteMany({}),
  ]);

  const demoPassword = process.env.SEED_PASSWORD || "Password1!";

  const [eyad, sarah] = await User.create([
    {
      username: "eyad",
      email: "eyad@test.com",
      password: demoPassword,
    },
    {
      username: "sarah",
      email: "sarah@test.com",
      password: demoPassword,
    },
  ]);

  const [dicaprio, mcconaughey, murphy, pugh] = await Actor.create([
    {
      name: "Leonardo DiCaprio",
      images: ["download.jpeg"],
      birthdate: new Date("1974-11-11"),
    },
    {
      name: "Matthew McConaughey",
      images: ["Matthew_McConaughey.jpeg"],
      birthdate: new Date("1969-11-04"),
    },
    {
      name: "Cillian Murphy",
      images: ["624d2a43-9a81-4294-ad51-209110a6157f.jpeg"],
      birthdate: new Date("1976-05-25"),
    },
    {
      name: "Florence Pugh",
      images: [
        "4bea638c-6660-4b47-bd52-f24df46622a1.webp",
        "709c19cc-af7e-43c3-9a04-e4761c2e13e2.jpeg",
      ],
      birthdate: new Date("1996-01-03"),
    },
  ]);

  const [inception, interstellar, oppenheimer] = await Movie.create([
    {
      title: "Inception",
      year: 2010,
      genres: ["Action", "Sci-Fi", "Thriller"],
      description:
        "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
      trailerLink: "https://www.youtube.com/watch?v=YoHD9XEInc0",
      director: "Christopher Nolan",
      actors: [dicaprio._id, murphy._id],
    },
    {
      title: "Interstellar",
      year: 2014,
      genres: ["Adventure", "Drama", "Sci-Fi"],
      description:
        "When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot is tasked to pilot a spacecraft, along with a team of researchers, to find a new planet for humans.",
      trailerLink: "https://www.youtube.com/watch?v=zSWdZVtXT7E",
      director: "Christopher Nolan",
      image: "bd06d6c0-fa54-4978-bb56-c97a9b2a2170.jpg",
      actors: [mcconaughey._id],
    },
    {
      title: "Oppenheimer",
      year: 2023,
      genres: ["Biography", "Drama", "History"],
      description:
        "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.",
      trailerLink: "https://www.youtube.com/watch?v=uYPbbksJxIg",
      director: "Christopher Nolan",
      actors: [murphy._id, pugh._id],
    },
  ]);

  await Review.create([
    {
      number: 9,
      comment: "One of the best sci-fi movies of the decade.",
      movie: inception._id,
      user: sarah._id,
    },
    {
      number: 9,
      comment: "Incredible visuals and emotional ending.",
      movie: interstellar._id,
      user: eyad._id,
    },
    {
      number: 10,
      comment: "Masterpiece of sound and tension.",
      movie: oppenheimer._id,
      user: eyad._id,
    },
  ]);

  console.log("Seeded demo users, actors, movies, and reviews successfully!");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
