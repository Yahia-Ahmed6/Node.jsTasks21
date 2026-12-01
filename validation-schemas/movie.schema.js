import { z } from "zod";
import mongoose from "mongoose";

const genresSchema = z.preprocess(
  (value) => {
    if (typeof value === "string") {
      return value
        .split(",")
        .map((genre) => genre.trim())
        .filter(Boolean);
    }
    return value;
  },
  z
    .array(z.string().trim().min(1))
    .min(1, "genres are required")
);

const actorsSchema = z.preprocess(
  (value) => {
    if (typeof value === "string") {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    return value;
  },

  z.array(
    z.string().refine(
      (id) => mongoose.isObjectIdOrHexString(id),
      "invalid actor id"
    )
  )
);

const youtubeSchema = z
  .string()
  .url("invalid trailer link")
  .refine((value) => {
    try {
      const url = new URL(value);

      if (!["http:", "https:"].includes(url.protocol)) {
        return false;
      }

      const host = url.hostname.toLowerCase();

      if (host === "youtu.be") {
        return /^\/[\w-]{11}\/?$/.test(url.pathname);
      }

      if (
        ![
          "youtube.com",
          "www.youtube.com",
          "m.youtube.com",
        ].includes(host)
      ) {
        return false;
      }

      if (url.pathname === "/watch") {
        return /^[\w-]{11}$/.test(
          url.searchParams.get("v") || ""
        );
      }

      return /^\/(embed|shorts)\/[\w-]{11}\/?$/.test(
        url.pathname
      );
    } catch {
      return false;
    }
  }, "trailerLink must be a valid YouTube video URL");

const movieSchema = z.object({
  title: z
    .string({ error: "title is required" })
    .trim()
    .min(1, "title is required"),

  year: z.coerce
    .number()
    .int("year must be an integer")
    .min(1888, "year must be 1888 or later")
    .max(2100, "year must be 2100 or earlier"),

  genres: genresSchema,

  description: z
    .string()
    .trim()
    .min(1, "description is required"),

  trailerLink: youtubeSchema,

  director: z
    .string()
    .trim()
    .min(1, "director is required"),

  actors: actorsSchema.optional(),
});

export const createMovieSchema = movieSchema;
export const updateMovieSchema = movieSchema.partial();