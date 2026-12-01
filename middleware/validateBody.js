import { z } from "zod";

export default function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const formatted = z.treeifyError(result.error);
      return res.status(422).json({
        errors: formatted.properties || {
          _root: {
            errors: formatted.errors,
          },
        },
      });
    }
    req.body = result.data;
    next();
  };
}