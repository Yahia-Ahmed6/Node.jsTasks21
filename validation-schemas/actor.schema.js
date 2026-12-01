import { z } from "zod";

const birthdateSchema = z.preprocess(
  (value) => {
    if (value === "" || value === null) {
      return undefined;
    }
    return value;
  },
  z.coerce.date().optional()
);

const actorSchema = z.object({
  name: z
    .string({ error: "name is required" })
    .trim()
    .min(1, "name is required"),
  birthdate: birthdateSchema,
});

export const createActorSchema = actorSchema;
export const updateActorSchema = actorSchema.partial();