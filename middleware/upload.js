import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { randomUUID } from "node:crypto";

const uploadDirectory = path.resolve("uploads");
fs.mkdirSync(uploadDirectory, {
  recursive: true,
});
const allowedExtensions = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
];

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, uploadDirectory);
  },

  filename(req, file, cb) {
    const extension = path
      .extname(file.originalname)
      .toLowerCase();
    cb(null, randomUUID() + extension);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter(req, file, cb) {
    const extension = path
      .extname(file.originalname)
      .toLowerCase();
    if (
      !allowedExtensions.includes(extension) ||
      !allowedMimeTypes.includes(file.mimetype)
    ) {
      return cb(new Error("invalid image type"));
    }
    cb(null, true);
  },
});

function handleUpload(middleware) {
  return (req, res, next) => {
    middleware(req, res, (error) => {
      if (error) {
        return res.status(422).json({
          errors: {
            [error.field || "image"]: {
              errors: [error.message],
            },
          },
        });
      }
      next();
    });
  };
}

export const uploadSingle = (field = "image") =>handleUpload(upload.single(field));

export const uploadMultiple = (field = "images") =>handleUpload(upload.array(field, 5));