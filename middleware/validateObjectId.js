import mongoose from "mongoose";

export default function validateObjectId(param = "id") {
  return (req, res, next) => {
    const id = req.params[param];
    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        error: "invalid id",
      });
    }
    next();
  };
}