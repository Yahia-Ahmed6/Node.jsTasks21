import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

const sessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    default: () =>
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  },
});

sessionSchema.statics.createSession = async function (userId) {
  const sessionId = randomBytes(32).toString("hex");
  return this.create({
    sessionId,
    user: userId,
  });
};

sessionSchema.statics.validateSession = async function (sessionId) {
  if (!sessionId) return null;
  const session = await this.findOne({
    sessionId,
    expiresAt: { $gt: new Date() },
  }).populate("user");

  if (!session || !session.user) {
    return null;
  }
  return session;
};

const Session = mongoose.model("Session", sessionSchema);

export default Session;
