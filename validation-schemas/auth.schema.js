import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("invalid email");
const passwordSchema = z
  .string()
  .min(8, "password must be at least 8 characters")
  .regex(
    /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).+$/,
    "password must contain at least 1 capital letter, 1 small letter, 1 digit, and 1 special character"
  );

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(2, "username must be at least 2 characters"),
    email: emailSchema,
    password: passwordSchema,
    password_confirmation: z.string(),
  })
  .refine(
    (data) =>
      data.password === data.password_confirmation,
    {
      message: "password confirmation does not match",
      path: ["password_confirmation"],
    }
  );

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, "password is required"),
});
export const forgotPasswordSchema = z.object({
  email: emailSchema,
});
export const resetPasswordSchema = z
  .object({
    email: emailSchema,

    otp: z
      .string()
      .regex(/^\d{6}$/, "otp must be 6 digits"),

    new_password: passwordSchema,
    new_password_confirmation: z.string(),
  })
  .refine(
    (data) =>
      data.new_password === data.new_password_confirmation,
    {
      message: "password confirmation does not match",
      path: ["new_password_confirmation"],
    }
  );