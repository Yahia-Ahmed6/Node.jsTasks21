import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { randomInt } from "node:crypto";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      minlength: 2,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    image: {
      type: String,
      default: null,
    },
    resetOtp: {
      type: String,
      select: false,
    },
    resetOtpExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.generateOtp = function () {
  const otp = randomInt(100000, 1000000).toString();
  this.resetOtp = otp;
  this.resetOtpExpires = new Date(Date.now() + 15 * 60 * 1000);
  return otp;
};

userSchema.methods.verifyOtp = function (otp) {
  return (this.resetOtp === otp && this.resetOtpExpires > new Date());
};

userSchema.methods.clearOtp = function () {
  this.resetOtp = undefined;
  this.resetOtpExpires = undefined;
};

userSchema.set("toJSON", {
  transform(doc, ret) {
    delete ret.password;
    delete ret.resetOtp;
    delete ret.resetOtpExpires;
    delete ret.__v;

    return ret;
  },
});

const User = mongoose.model("User", userSchema);

export default User;