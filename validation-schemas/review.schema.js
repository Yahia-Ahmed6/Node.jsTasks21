import { z } from "zod";

const reviewSchema = z.object({
  number: z.coerce
    .number()
    .min(0, "rating must be between 0 and 10")
    .max(10, "rating must be between 0 and 10"),

  comment: z.string().optional(),
});
export const createReviewSchema = reviewSchema;

export const updateReviewSchema = reviewSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "at least one field is required",
    }
  );