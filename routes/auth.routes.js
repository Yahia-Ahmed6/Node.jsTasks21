import express from "express";
import User from "../models/User.js";
import Session from "../models/Session.js";
import checkAuth from "../middleware/checkAuth.js";
import validateBody from "../middleware/validateBody.js";
import { uploadSingle } from "../middleware/upload.js";
import {registerSchema,loginSchema,forgotPasswordSchema,resetPasswordSchema} from "../validation-schemas/auth.schema.js";

export const authRouter = express.Router();

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
};

authRouter.post("/register",uploadSingle("image"),validateBody(registerSchema),async (req, res) => {
    const { username, email, password } = req.body;
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(422).json({
        errors: {
          email: {
            errors: ["email already in use"],
          },
        },
      });
    }

    const user = await User.create({
      username,
      email,
      password,
      image: req.file?.filename || null,
    });

    return res.status(201).json({
      message: "register successful, you can now login",
      data: { user },
    });
  }
);

authRouter.post("/login",validateBody(loginSchema),async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email }) .select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        error: "invalid email or password",
      });
    }
    const session = await Session.createSession(user._id);

    res.cookie("movie_session", session.sessionId, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.status(200).json({
      message: "login successful",
      data: { user },
    });
  }
);

authRouter.post("/logout", async (req, res) => {
  const sessionId = req.cookies.movie_session;
  if (sessionId) {
    await Session.deleteOne({ sessionId });
  }
  res.clearCookie("movie_session", cookieOptions);
  return res.status(200).json({
    message: "logout successful",
  });
});

authRouter.post("/forgot-password",validateBody(forgotPasswordSchema),async (req, res) => {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        error: "user with this email does not exist",
      });
    }
    const otp = user.generateOtp();
    await user.save();
    return res.status(200).json({
      message: "otp generated successfully",
      otp,
    });
  }
);

authRouter.post("/reset-password",validateBody(resetPasswordSchema),async (req, res) => {
    const { email, otp, new_password } = req.body;

    const user = await User.findOne({ email }) .select("+password +resetOtp +resetOtpExpires");

    if (!user || !user.verifyOtp(otp)) {
      return res.status(400).json({
        error: "invalid or expired otp",
      });
    }
    user.password = new_password;
    user.clearOtp();
    await user.save();
    return res.status(200).json({
      message: "password reset successful, you can now login",
    });
  }
);

authRouter.get("/me", checkAuth, (req, res) => {
  return res.status(200).json({
    data: {user: req.user},
  });
});