import { NextFunction, Request, Response, Router } from "express";
import { notificationService } from "./notification.service.js";
import { authentication } from "../../middleware/authentication.middleware.js";
import { validation } from "../../middleware/validation.middleware.js";
import { responseFormatter } from "../../middleware/response.middleware.js";
import mongoose from "mongoose";

const router = Router({ caseSensitive: true, strict: true });
router.post(
  "/send-notification",
  async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<Response> => {
    const token = req.body.token;
    await notificationService.sendNotification({
      token,
      notification: { title: "hello", body: "lorem" },
    });
    return res.status(200).json({ message: "done" });
  },
);
router.get(
  "/",
  authentication(),
//   validation(validators.list),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const data = await notificationService.getAll(req.user._id, { page, limit });
    return { status: 200, data };
  }),
);


router.patch(
  "/read-all",
  authentication(),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    const data = await notificationService.markAllAsRead(req.user._id);
    return { status: 200, data };
  }),
);




router.get(
  "/:notificationId",
  authentication(),
//   validation(validators.notificationId),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    const data = await notificationService.getOne(
      req.user._id,
      req.params.notificationId as unknown as mongoose.Types.ObjectId,
    );
    return { status: 200, data };
  }),
);


router.patch(
  "/:notificationId/read",
  authentication(),
//   validation(validators.notificationId),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    const data = await notificationService.markAsRead(
      req.user._id,
      req.params.notificationId as unknown as mongoose.Types.ObjectId,
    );
    return { status: 200, data };
  }),
);

router.delete(
  "/:notificationId",
  authentication(),
//   validation(validators.notificationId),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    const data = await notificationService.delete(
      req.user._id,
      req.params.notificationId as unknown as mongoose.Types.ObjectId,
    );
    return { status: 200, data };
  }),
);
export default router;
