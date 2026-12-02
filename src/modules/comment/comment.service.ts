import { ListDto } from './../post/dto/post.dto';
import { postService, PostService } from "./../post/post.service";
import mongoose from "mongoose";
import { CommentRepository } from "../../common/repository/comment.repository.js";
import { HComment } from "../../DB/model/comment.model.js";
import { IComment } from "../../common/interface/comment.interface.js";
import {
  ForbiddenRequestException,
  NotFoundException,
} from "../../common/exception/domain.exception.js";
import { PostRepository } from "../../common/repository/post.repository.js";
import { HUser } from "../../DB/model/user.model.js";
import { CreateCommentDto, ReplyDto } from "./dto/comment.dto.js";
import { IFile } from "../../common/types/multer.type.js";
import {
  cloudService,
  CloudService,
} from "../../common/service/cloud.service.js";
import { createNumberOtp } from "../../common/utilis/email/otp.js";
import { notificationService, NotificationService } from '../notification/notification.service.js';
import { NotificationTypeEnum } from '../../common/enum/notifaction.enum.js';
import { NotificationRepository } from '../../common/repository/notification.repository.js';

export class commentService {
    private notificationService: NotificationService;
  private readonly commentRepository: CommentRepository;
   private notificationRepository: NotificationRepository;
  private readonly postRepository: PostRepository;
  private postService: PostService;
  private cloudService: CloudService;

  constructor() {
    this.commentRepository = new CommentRepository();
    this.postRepository = new PostRepository();
    this.notificationRepository = new NotificationRepository(),
    this.postService = postService;
    this.cloudService = cloudService;
     this.notificationService = notificationService;
  }
  // create comment
  async createComment(
    user: HUser,
    { postId }: CreateCommentDto["params"],
    { content, mentions }: CreateCommentDto["body"],
    files: IFile[],
  ): Promise<IComment> {
    let attachments: string[] = [];
    const folderId = createNumberOtp();
    const post = await this.postService.getPost(postId, user);
    if (files?.length) {
      attachments = await this.cloudService.uploadAssets({
        files,
        folder: `post/${post.folderId}comments/${folderId}`,
      });
    }
    const comment = await this.commentRepository.createOne({
      data: {
        folderId,
        createdBy: user._id,
        postId,
        content,
        mentions,
        attachments,
      },
    });
     if (!comment.createdBy.equals(user._id)) {
  await this.notificationService.sendNotifications({
    tokens: await this.notificationService.getFCMs({ userId: comment.createdBy }),
    notification: { title: "Comment session", body: "New Comment Done" },
  });
}
    return comment.toJSON();
  }
  //===============================
  // create reply
  async reply(
    user: HUser,
    { postId }: ReplyDto["params"],
    { content, mentions, commentId,FCM }: ReplyDto["body"],
    files: IFile[],
  ): Promise<IComment> {
    let attachments: string[] = [];
    const folderId = createNumberOtp();
    const parentComment = await this.commentRepository.findOne({
      filter: { _id: commentId },
      options: {
        populate: [
          { path: "postId", match: { ...this.postService.getPrivacy(user) } },
        ],
      },
    });
    if (!parentComment?.postId) {
      throw new NotFoundException("fail to find matching comment");
    }
    if (files?.length) {
      attachments = await this.cloudService.uploadAssets({
        files,
        folder: `post/${postId.toString()}comments/${parentComment.folderId}`,
      });
    }
    const comment = await this.commentRepository.createOne({
      data: {
        folderId,
        createdBy: user._id,
        postId,
        content,
        mentions,
        attachments,
        commentId,
      },
    });
   if (!parentComment.createdBy.equals(user._id)) {
  await this.notificationService.sendNotifications({
    tokens: await this.notificationService.getFCMs({ userId: parentComment.createdBy }),
    notification: { title: "Reply session", body: "New reply Done" },
  });
    await this.notificationService.create({
      sender_id: user._id,
      recipient_id: parentComment.createdBy,
      type: NotificationTypeEnum.REPLY,
       comment_id: parentComment._id ,
    });
}

    
    return comment.toJSON();
  }
  //=================================
  // get post comments
  async getAllCommentsOnPost(
    user: HUser,
    postId: mongoose.Types.ObjectId,
    { page, limit }:ListDto['query'],
  ) {
    const {
      docs,
      pages,
      currentPage,
      limit: pageSize,
    } = await this.commentRepository.paginate({
      filter: {
        createdBy: user._id,
        isDeleted: false,
        postId,
      },
      page,
      limit,
    });

    if (!docs.length) {
      throw new NotFoundException("No comments on this post");
    }
    return {
      docs,
      pages,
      page: currentPage,
      limit: pageSize,
    };
  }
  //=====================================
  // get single comment
  async getSingleComment(
    commentId: mongoose.Types.ObjectId,
  ) {
    const existComment = await this.commentRepository.find({
    filter:{_id: commentId}  
    });
     const replies = await this.commentRepository.find({
    filter:{commentId: commentId}  
    });
  
    if (!existComment.length) {
      throw new NotFoundException("this comment not found");
    }
  return { ...existComment[0]!.toObject(), replies }
  
  }
  //====================================
  //update comment
  async update(
    user: HUser,
    data: Partial<IComment>,
    commentId: mongoose.Types.ObjectId,
  ): Promise<HComment> {
    const comment = await this.commentRepository.findById({
      id: commentId,
    });
    if (!comment || comment.isDeleted) {
      throw new NotFoundException("comment not found");
    }
    if (!comment.createdBy.equals(user._id)) {
      throw new ForbiddenRequestException("You are not allowed to update");
    }
    const updatedComment = await this.commentRepository.findByIdUpdate({
      id: commentId,
      update: { $set: data },
      options: { runValidators: true },
    });
    if (!updatedComment) {
      throw new NotFoundException("comment not found");
    }
    return updatedComment;
  }
  //===============================
  //delete comment
  async delete(commentId: mongoose.Types.ObjectId, user: HUser) {
    const comment = await this.commentRepository.findById({
      id: commentId,
    });
    if (!comment || comment.isDeleted) {
      throw new NotFoundException("comment not found");
    }
    if (!comment.createdBy.equals(user._id)) {
      throw new ForbiddenRequestException("You are not allowed to delete");
    }
    const data = await this.commentRepository.deleteOne({
      filter: { createdBy: user._id, _id: commentId },
    });
    if (!data.deletedCount) {
      throw new NotFoundException("invalid message id");
    }
     await this.commentRepository.deleteMany({
    filter: { commentId: commentId },
  });
     await this.notificationRepository.deleteMany({
      filter: { comment_id: commentId },
    });
    return data;
  }
}

export default new commentService();
