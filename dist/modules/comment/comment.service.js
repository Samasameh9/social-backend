"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentService = void 0;
const post_service_1 = require("./../post/post.service");
const comment_repository_js_1 = require("../../common/repository/comment.repository.js");
const domain_exception_js_1 = require("../../common/exception/domain.exception.js");
const post_repository_js_1 = require("../../common/repository/post.repository.js");
const cloud_service_js_1 = require("../../common/service/cloud.service.js");
const otp_js_1 = require("../../common/utilis/email/otp.js");
const notification_service_js_1 = require("../notification/notification.service.js");
const notifaction_enum_js_1 = require("../../common/enum/notifaction.enum.js");
const notification_repository_js_1 = require("../../common/repository/notification.repository.js");
class commentService {
    notificationService;
    commentRepository;
    notificationRepository;
    postRepository;
    postService;
    cloudService;
    constructor() {
        this.commentRepository = new comment_repository_js_1.CommentRepository();
        this.postRepository = new post_repository_js_1.PostRepository();
        this.notificationRepository = new notification_repository_js_1.NotificationRepository(),
            this.postService = post_service_1.postService;
        this.cloudService = cloud_service_js_1.cloudService;
        this.notificationService = notification_service_js_1.notificationService;
    }
    async createComment(user, { postId }, { content, mentions }, files) {
        let attachments = [];
        const folderId = (0, otp_js_1.createNumberOtp)();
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
    async reply(user, { postId }, { content, mentions, commentId, FCM }, files) {
        let attachments = [];
        const folderId = (0, otp_js_1.createNumberOtp)();
        const parentComment = await this.commentRepository.findOne({
            filter: { _id: commentId },
            options: {
                populate: [
                    { path: "postId", match: { ...this.postService.getPrivacy(user) } },
                ],
            },
        });
        if (!parentComment?.postId) {
            throw new domain_exception_js_1.NotFoundException("fail to find matching comment");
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
                type: notifaction_enum_js_1.NotificationTypeEnum.REPLY,
                comment_id: parentComment._id,
            });
        }
        return comment.toJSON();
    }
    async getAllCommentsOnPost(user, postId, { page, limit }) {
        const { docs, pages, currentPage, limit: pageSize, } = await this.commentRepository.paginate({
            filter: {
                createdBy: user._id,
                isDeleted: false,
                postId,
            },
            page,
            limit,
        });
        if (!docs.length) {
            throw new domain_exception_js_1.NotFoundException("No comments on this post");
        }
        return {
            docs,
            pages,
            page: currentPage,
            limit: pageSize,
        };
    }
    async getSingleComment(commentId) {
        const existComment = await this.commentRepository.find({
            filter: { _id: commentId }
        });
        const replies = await this.commentRepository.find({
            filter: { commentId: commentId }
        });
        if (!existComment.length) {
            throw new domain_exception_js_1.NotFoundException("this comment not found");
        }
        return { ...existComment[0].toObject(), replies };
    }
    async update(user, data, commentId) {
        const comment = await this.commentRepository.findById({
            id: commentId,
        });
        if (!comment || comment.isDeleted) {
            throw new domain_exception_js_1.NotFoundException("comment not found");
        }
        if (!comment.createdBy.equals(user._id)) {
            throw new domain_exception_js_1.ForbiddenRequestException("You are not allowed to update");
        }
        const updatedComment = await this.commentRepository.findByIdUpdate({
            id: commentId,
            update: { $set: data },
            options: { runValidators: true },
        });
        if (!updatedComment) {
            throw new domain_exception_js_1.NotFoundException("comment not found");
        }
        return updatedComment;
    }
    async delete(commentId, user) {
        const comment = await this.commentRepository.findById({
            id: commentId,
        });
        if (!comment || comment.isDeleted) {
            throw new domain_exception_js_1.NotFoundException("comment not found");
        }
        if (!comment.createdBy.equals(user._id)) {
            throw new domain_exception_js_1.ForbiddenRequestException("You are not allowed to delete");
        }
        const data = await this.commentRepository.deleteOne({
            filter: { createdBy: user._id, _id: commentId },
        });
        if (!data.deletedCount) {
            throw new domain_exception_js_1.NotFoundException("invalid message id");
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
exports.commentService = commentService;
exports.default = new commentService();
