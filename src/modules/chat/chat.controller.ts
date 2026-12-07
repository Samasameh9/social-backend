import { NextFunction, Request, Response, Router } from "express";
import { authentication } from "../../middleware/authentication.middleware.js";
import { validation } from "../../middleware/validation.middleware.js";
import { responseFormatter } from "../../middleware/response.middleware.js";
import { chatService } from "./chat.service.js";
import { ListDto } from "../post/dto/post.dto.js";
import { IResponse } from "../../common/interface/response.interface.js";
import { HChatMessage } from "../../DB/model/chatMessage.model.js";
import { IPaginate } from "../../common/interface/paginate.interface.js";
import { IChat, IChatMessage } from "../../common/interface/chat.interface.js";
import { uploadMiddleware } from "../../middleware/multer.middleware.js";
import {
  FileValidation,
  localFileUpload,
} from "../../common/utilis/multer/local.multer.js";
import { IFile } from "../../common/types/multer.type.js";

const router = Router();

router.get(
  "/",
  authentication(),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IPaginate<IChatMessage>>> => {
      const result = await chatService.getOvoChat(
        req.query as unknown as ListDto["query"] & { friendId: string },
        req.user,
      );
      return { data: result };
    },
  ),
);
router.get(
  "/group",
  authentication(),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IPaginate<IChatMessage>>> => {
      const result = await chatService.getOVMChat(
        req.query as unknown as ListDto["query"] & { groupId: string },
        req.user,
      );
      console.log(result)
      return { data: result };
    },
  ),
);


router.post(
  "/group",
  authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({}).single("attachment"),
    validation: FileValidation.image,
    customPath: "chat",
    isRequired: false,
  }),
  responseFormatter(
    async (
      req: Request,
      res: Response,
      next: NextFunction,
    ): Promise<IResponse<IChat>> => {
      const result = await chatService.createChatGroup(
        req.user,
        req.body,
        req.file as IFile,
      );
      return { status: 201, data: result };
    },
  ),
);

export default router;
