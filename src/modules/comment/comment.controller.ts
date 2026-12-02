import {
  NextFunction,
  Request,
  Response,
  Router,
  type Router as RouterType,
} from "express";
import { authentication } from "../../middleware/authentication.middleware.js";
import {
  FileValidation,
  localFileUpload,
} from "../../common/utilis/multer/local.multer.js";
import { StorageApproachEnum } from "../../common/enum/multer.enum.js";
import { uploadMiddleware } from "../../middleware/multer.middleware.js";
import { responseFormatter } from "../../middleware/response.middleware.js";
import { IResponse } from "../../common/interface/response.interface.js";
import { IComment } from "../../common/interface/comment.interface.js";
import commentService from "./comment.service.js";
import mongoose from "mongoose";
import * as validators from "./comment.validation";
import { validation } from "../../middleware/validation.middleware.js";
import { IFile } from "../../common/types/multer.type.js";
import { ListDto } from "./dto/comment.dto.js";

const router: RouterType = Router({ strict: true, caseSensitive: true });

// create comment
router.post(
  "/:postId",
  authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({
      storageApproach: StorageApproachEnum.MEMORY,
    }).array("attachments"),
    validation: FileValidation.image,
    customPath: "Comment",
  }),
  validation(validators.createComment),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IComment>> => {
      const data = await commentService.createComment(
        req.user,
        req.validate.params,
        req.validate.body,
        req.files as IFile[]
      );

      return { status: 201, data };
    },
  ),
);
// create reply
router.post(
  "/reply/:postId",
  authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({
      storageApproach: StorageApproachEnum.MEMORY,
    }).array("attachments"),
    validation: FileValidation.image,
    customPath: "Comment",
  }),
  validation(validators.reply),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IComment>> => {
      const data = await commentService.reply(
        req.user,
        req.validate.params,
        req.validate.body,
        req.files as IFile[],
        
      );

      return { status: 201, data };
    },
  ),
);
//=======================================
// get comments on specific post
router.get(
  "/all-comments-on-post/:postId",
  authentication(),
  validation(validators.list),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const data = await commentService.getAllCommentsOnPost(
      req.user,
      req.validate.params.postId,
      req.validate.query as ListDto['query'],
    );
    return { status: 200, data };
  }),
);
//====================================
// get single comment by id
router.get(
  "/:commentId",
  authentication(),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IComment | null | undefined>> => {
      const data = await commentService.getSingleComment(
        req.params.commentId as unknown as mongoose.Types.ObjectId,
      );
      return { status: 200, data };
    },
  ),
);
//================================
// update comment
router.patch(
  "/:commentId",
  authentication(),
  validation(validators.update),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    const data = await commentService.update(
      req.user,
      req.body,
      req.params.commentId as unknown as mongoose.Types.ObjectId,
    );
    return { res, data };
  }),
);
//=================================
// delete comment
router.delete(
  "/:commentId",
  authentication(),
  responseFormatter(async (req: Request, res: Response, next: NextFunction) => {
    const data = await commentService.delete(
      req.params.commentId as unknown as mongoose.Types.ObjectId,
      req.user,
    );
    return { res, data };
  }),
);
export default router;
