"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postService = exports.PostService = void 0;
const post_repository_1 = require("./../../common/repository/post.repository");
const domain_exception_js_1 = require("../../common/exception/domain.exception.js");
const user_repository_js_1 = require("../../common/repository/user.repository.js");
const cloud_service_js_1 = require("../../common/service/cloud.service.js");
const otp_js_1 = require("../../common/utilis/email/otp.js");
const objectId_js_1 = require("../../common/utilis/objectId.js");
const post_enum_js_1 = require("../../common/enum/post.enum.js");
const comment_repository_js_1 = require("../../common/repository/comment.repository.js");
const realtime_gateway_js_1 = require("../realtime/realtime.gateway.js");
const postPopulate = [
    {
        path: "createdBy",
        populate: [
            {
                path: "followers",
            },
            {
                path: "following",
            },
        ],
    },
    {
        path: "mentions",
    },
    {
        path: "sharedBy",
    },
    {
        path: "reactions.createdBy",
    },
];
class PostService {
    postRepository;
    userRepository;
    commentRepository;
    cloudService;
    realTimeGateway;
    constructor() {
        this.postRepository = new post_repository_1.PostRepository();
        this.userRepository = new user_repository_js_1.UserRepository();
        this.commentRepository = new comment_repository_js_1.CommentRepository();
        this.cloudService = cloud_service_js_1.cloudService;
        this.realTimeGateway = realtime_gateway_js_1.realTimeGateway;
    }
    getPrivacy(user) {
        return {
            $or: [
                { privacy: post_enum_js_1.PrivacyPostEnum.PUBLIC },
                { privacy: post_enum_js_1.PrivacyPostEnum.ONLY_ME, createdBy: user._id },
                {
                    privacy: post_enum_js_1.PrivacyPostEnum.FRIEND,
                    createdBy: { $in: [user._id, ...user.followers] },
                },
            ],
        };
    }
    async getPost(postId, user) {
        const existPost = await this.postRepository.findOne({
            filter: { _id: postId, ...this.getPrivacy(user) },
        });
        if (!existPost) {
            throw new domain_exception_js_1.NotFoundException("this post not found");
        }
        return existPost;
    }
    async createPost(user, { content, privacy, mentions, allowShare }, files) {
        const folderId = (0, otp_js_1.createNumberOtp)();
        let attachments = [];
        if (mentions?.length &&
            (await this.userRepository.find({
                filter: { _id: { $in: mentions } },
            })).length != mentions.length) {
            throw new domain_exception_js_1.NotFoundException("some of mentioned account not exist");
        }
        if (files?.length) {
            attachments = await this.cloudService.uploadAssets({
                files,
                folder: `post/${folderId}`,
            });
        }
        const post = await this.postRepository.create({
            data: {
                folderId,
                createdBy: user._id,
                content,
                attachments,
                privacy,
                mentions,
                allowShare,
            },
        });
        return post;
    }
    async getAllPosts(user, { page, limit, search }) {
        const { docs, pages, currentPage, limit: pageSize, } = await this.postRepository.paginate({
            filter: {
                isDeleted: false,
                ...this.getPrivacy(user),
            },
            options: {
                populate: postPopulate,
            },
            page,
            limit,
        });
        if (!docs.length) {
            throw new domain_exception_js_1.NotFoundException("No posts for you");
        }
        return {
            docs,
            pages,
            currentPage,
            limit: pageSize,
            count: docs.length,
        };
    }
    async getSinglePost(postId, user) {
        const existPost = await this.postRepository.findOne({
            filter: { _id: postId },
            options: {
                populate: [
                    {
                        path: "createdBy",
                        populate: [
                            {
                                path: "followers",
                            },
                            {
                                path: "following",
                            },
                        ],
                    },
                    {
                        path: "mentions",
                    },
                    {
                        path: "sharedBy",
                    },
                    {
                        path: "reactions.createdBy",
                    },
                ],
            },
        });
        if (!existPost) {
            throw new domain_exception_js_1.NotFoundException("this post not found");
        }
        return existPost;
    }
    async update(user, { allowShare, removeAttachments = [], removeMention = [], mentions = [], privacy, content, }, files = [], { postId }) {
        if (mentions?.length &&
            (await this.userRepository.find({
                filter: { _id: { $in: mentions } },
            })).length != mentions.length) {
            throw new domain_exception_js_1.NotFoundException("some of mentioned account not exist");
        }
        const post = await this.postRepository.findOne({
            filter: { _id: postId },
        });
        if (!post || post.isDeleted) {
            throw new domain_exception_js_1.NotFoundException("Post not found");
        }
        if (!post.createdBy.equals(user._id)) {
            throw new domain_exception_js_1.ForbiddenRequestException("You are not allowed to update");
        }
        removeAttachments = removeAttachments.filter((ele) => post.attachments?.includes(ele));
        const postAttachmentsLength = post.attachments?.length + files.length - removeAttachments.length;
        const postContent = content ?? post.content;
        if (!postContent?.length && postAttachmentsLength < 1) {
            throw new domain_exception_js_1.BadRequestException("post cannot be empty");
        }
        let newAttachments = [];
        if (files.length) {
            newAttachments = await this.cloudService.uploadAssets({
                files,
                folder: `post/${post.folderId}`,
            });
        }
        const updatedPost = await this.postRepository.findOneUpdate({
            filter: {
                _id: postId,
                createdBy: user._id,
                $expr: {
                    $lte: [
                        {
                            $size: {
                                $setUnion: [
                                    {
                                        $setDifference: ["$attachments", removeAttachments],
                                    },
                                    newAttachments,
                                ],
                            },
                        },
                        3,
                    ],
                },
            },
            update: [
                {
                    $set: {
                        content: postContent,
                        allowShare: allowShare ?? post.allowShare,
                        privacy: privacy ?? post.privacy,
                        mentions: {
                            $setUnion: [
                                {
                                    $setDifference: [
                                        "$mentions",
                                        removeMention.map((ele) => (0, objectId_js_1.toObjectId)(ele)),
                                    ],
                                },
                                mentions.map((ele) => (0, objectId_js_1.toObjectId)(ele)),
                            ],
                        },
                        attachments: {
                            $setUnion: [
                                {
                                    $setDifference: ["$attachments", removeAttachments],
                                },
                                newAttachments,
                            ],
                        },
                    },
                },
            ],
        });
        if (!updatedPost) {
            if (newAttachments?.length) {
                await this.cloudService.deleteAssets({ Keys: newAttachments });
            }
            if (removeAttachments?.length) {
                await this.cloudService.deleteAssets({ Keys: removeAttachments });
            }
            throw new domain_exception_js_1.NotFoundException("invalid post");
        }
        return updatedPost;
    }
    async delete(postId, user) {
        const post = await this.postRepository.findById({
            id: postId,
        });
        if (!post || post.isDeleted) {
            throw new domain_exception_js_1.NotFoundException("Post not found");
        }
        if (!post.createdBy.equals(user._id)) {
            throw new domain_exception_js_1.ForbiddenRequestException("You are not allowed to delete");
        }
        const data = await this.postRepository.deleteOne({
            filter: { createdBy: user._id, _id: postId },
        });
        if (!data.deletedCount) {
            throw new domain_exception_js_1.NotFoundException("invalid message id");
        }
        await this.commentRepository.deleteMany({
            filter: { postId: post._id },
        });
        return data;
    }
    async react(user, { postId }, { reaction }) {
        const post = await this.postRepository.findOneUpdate({
            filter: {
                _id: postId,
                ...this.getPrivacy(user),
            },
            update: [
                {
                    $set: {
                        reactions: {
                            $let: {
                                vars: {
                                    allReactions: {
                                        $ifNull: ["$reactions", []],
                                    },
                                },
                                in: {
                                    $let: {
                                        vars: {
                                            userReactions: {
                                                $filter: {
                                                    input: "$$allReactions",
                                                    as: "item",
                                                    cond: {
                                                        $eq: ["$$item.createdBy", user._id],
                                                    },
                                                },
                                            },
                                        },
                                        in: {
                                            $cond: [
                                                { $gt: [{ $size: "$$userReactions" }, 0] },
                                                {
                                                    $cond: [
                                                        {
                                                            $eq: [
                                                                { $first: "$$userReactions.reaction" },
                                                                reaction,
                                                            ],
                                                        },
                                                        {
                                                            $filter: {
                                                                input: "$$allReactions",
                                                                as: "item",
                                                                cond: {
                                                                    $ne: ["$$item.createdBy", user._id],
                                                                },
                                                            },
                                                        },
                                                        {
                                                            $map: {
                                                                input: "$$allReactions",
                                                                as: "item",
                                                                in: {
                                                                    $cond: [
                                                                        {
                                                                            $eq: ["$$item.createdBy", user._id],
                                                                        },
                                                                        {
                                                                            $mergeObjects: [
                                                                                "$$item",
                                                                                {
                                                                                    reaction,
                                                                                    updatedAt: "$$NOW",
                                                                                },
                                                                            ],
                                                                        },
                                                                        "$$item",
                                                                    ],
                                                                },
                                                            },
                                                        },
                                                    ],
                                                },
                                                {
                                                    $concatArrays: [
                                                        "$$allReactions",
                                                        [
                                                            {
                                                                createdBy: user._id,
                                                                reaction,
                                                                createdAt: "$$NOW",
                                                                updatedAt: "$$NOW",
                                                            },
                                                        ],
                                                    ],
                                                },
                                            ],
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            ],
            options: {
                populate: postPopulate,
            },
        });
        if (!post) {
            throw new domain_exception_js_1.NotFoundException("this post not found");
        }
        const receiversIds = await this.realTimeGateway.realTimeService.getSockets({
            userId: post.createdBy._id,
        });
        if (receiversIds?.length) {
            this.realTimeGateway
                .getIo()
                .to(receiversIds)
                .emit("likePost", { postId, user, reaction });
        }
        return post.toJSON();
    }
}
exports.PostService = PostService;
exports.postService = new PostService();
