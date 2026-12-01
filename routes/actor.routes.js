import express from "express";

import Actor from "../models/Actor.js";
import Movie from "../models/Movie.js";

import checkAuth from "../middleware/checkAuth.js";
import validateBody from "../middleware/validateBody.js";
import validateObjectId from "../middleware/validateObjectId.js";

import {createActorSchema,updateActorSchema,} from "../validation-schemas/actor.schema.js";
import { uploadMultiple } from "../middleware/upload.js";

export const actorRouter = express.Router();

actorRouter.get("/", async (req, res) => {
  const { search } = req.query;
  const actors = await Actor.searchByName(
    typeof search === "string" ? search : ""
  );

  return res.status(200).json({
    data: actors,
  });
});

actorRouter.get("/:id",validateObjectId(),async (req, res) => {
    const actor = await Actor.findById(req.params.id)
      .populate({
        path: "movies",
        select: "title year image",
      });
    if (!actor) {
      return res.status(404).json({
        error: "actor not found",
      });
    }
    return res.status(200).json({
      data: actor,
    });
  }
);

actorRouter.post("/",checkAuth,uploadMultiple("images"),validateBody(createActorSchema),async (req, res) => {
    const images = (req.files || []).map(
      (file) => file.filename
    );

    const actor = await Actor.create({
      name: req.body.name,
      birthdate: req.body.birthdate,
      images,
    });

    return res.status(201).json({
      message: "actor created successfully",
      data: actor,
    });
  }
);

actorRouter.patch("/:id",checkAuth,validateObjectId(),uploadMultiple("images"),validateBody(updateActorSchema),async (req, res) => {
    const actor = await Actor.findById(req.params.id);

    if (!actor) {
      return res.status(404).json({
        error: "actor not found",
      });
    }
    if (req.body.name !== undefined) {
      actor.name = req.body.name;
    }
    if (req.body.birthdate !== undefined) {
      actor.birthdate = req.body.birthdate;
    }
    if (req.files && req.files.length > 0) {
      actor.images = req.files.map(
        (file) => file.filename
      );
    }

    await actor.save();
    return res.status(200).json({
      message: "actor updated successfully",
      data: actor,
    });
  }
);

actorRouter.delete("/:id",checkAuth,validateObjectId(),async (req, res) => {
    const actor = await Actor.findById(req.params.id);

    if (!actor) {
      return res.status(404).json({
        error: "actor not found",
      });
    }

    await Movie.updateMany(
      { actors: actor._id },
      {$pull: { actors: actor._id,}}
    );

    await actor.deleteOne();

    return res.status(200).json({
      message: "actor deleted successfully",
    });
  }
);
