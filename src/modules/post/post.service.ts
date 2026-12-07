import mongoose from "mongoose";
import { HUser } from "../../DB/model/user.model.js";
import { HPost } from "./../../DB/model/post.model";
import { IPost } from "./../../common/interface/post.interface";
import { PostRepository } from "./../../common/repository/post.repository";
import {
  BadRequestException,
  ForbiddenRequestException,
  NotFoundException,
} from "../../common/exception/domain.exception.js";
import {
  CreatePostDto,
  ListDto,
  ReactDto,
  UpdatePostDto,
} from "./dto/post.dto.js";
import { IFile } from "../../common/types/multer.type.js";
import { UserRepository } from "../../common/repository/user.repository.js";
import {
  cloudService,
  CloudService,
} from "../../common/service/cloud.service.js";
import { createNumberOtp } from "../../common/utilis/email/otp.js";
import { toObjectId } from "../../common/utilis/objectId.js";
import { IPaginate } from "../../common/interface/paginate.interface.js";
import { PrivacyPostEnum } from "../../common/enum/post.enum.js";
import { CommentRepository } from "../../common/repository/comment.repository.js";
import {
  realTimeGateway,
  RealTimeGateway,
} from "../realtime/realtime.gateway.js";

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

export class PostService {
  private postRepository: PostRepository;
  private userRepository: UserRepository;
  private commentRepository: CommentRepository;
  private cloudService: CloudService;
  private readonly realTimeGateway: RealTimeGateway;

  constructor() {
    this.postRepository = new PostRepository();
    this.userRepository = new UserRepository();
    this.commentRepository = new CommentRepository();
    this.cloudService = cloudService;
    this.realTimeGateway = realTimeGateway;
  }
  getPrivacy(user: HUser) {
    return {
      $or: [
        { privacy: PrivacyPostEnum.PUBLIC },
        { privacy: PrivacyPostEnum.ONLY_ME, createdBy: user._id },
        {
          privacy: PrivacyPostEnum.FRIEND,
          createdBy: { $in: [user._id, ...user.followers] },
        },
      ],
    };
  }
  async getPost(postId: string, user: HUser): Promise<HPost> {
    const existPost = await this.postRepository.findOne({
      filter: { _id: postId, ...this.getPrivacy(user) },
    });
    if (!existPost) {
      throw new NotFoundException("this post not found");
    }
    return existPost;
  }
  // create post
  async createPost(
    user: HUser,
    { content, privacy, mentions, allowShare }: CreatePostDto["body"],
    files: IFile[],
  ): Promise<IPost> {
    const folderId = createNumberOtp();
    let attachments: string[] = [];
    if (
      mentions?.length &&
      (
        await this.userRepository.find({
          filter: { _id: { $in: mentions } },
        })
      ).length != mentions.length
    ) {
      throw new NotFoundException("some of mentioned account not exist");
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
  //==================================
  // get all posts
  async getAllPosts(
    user: HUser,
    { page, limit, search }: ListDto["query"],
  ): Promise<IPaginate<IPost>> {
    const {
      docs,
      pages,
      currentPage,
      limit: pageSize,
    } = await this.postRepository.paginate({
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
      throw new NotFoundException("No posts for you");
    }

    return {
      docs,
      pages,
      currentPage,
      limit: pageSize,
      count: docs.length,
    };
  }
  //====================================
  //get single post
  async getSinglePost(
    postId: mongoose.Types.ObjectId,
    user: HUser,
  ): Promise<IPost | null | undefined> {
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
      throw new NotFoundException("this post not found");
    }
    return existPost;
  }
  //=======================================
  //update post
  async update(
    user: HUser,
    {
      allowShare,
      removeAttachments = [],
      removeMention = [],
      mentions = [],
      privacy,
      content,
    }: UpdatePostDto["body"],
    files: IFile[] = [],
    { postId }: UpdatePostDto["params"],
  ): Promise<IPost> {
    if (
      mentions?.length &&
      (
        await this.userRepository.find({
          filter: { _id: { $in: mentions } },
        })
      ).length != mentions.length
    ) {
      throw new NotFoundException("some of mentioned account not exist");
    }
    const post = await this.postRepository.findOne({
      filter: { _id: postId },
    });
    if (!post || post.isDeleted) {
      throw new NotFoundException("Post not found");
    }
    if (!post.createdBy.equals(user._id)) {
      throw new ForbiddenRequestException("You are not allowed to update");
    }
    removeAttachments = removeAttachments.filter((ele) =>
      post.attachments?.includes(ele),
    );
    const postAttachmentsLength =
      post.attachments?.length! + files.length - removeAttachments.length;
    // if (postAttachmentsLength > 3) {
    //   throw new BadRequestException("post cannot hold more than 3 files");
    // }
    const postContent = content ?? post.content;
    if (!postContent?.length && postAttachmentsLength < 1) {
      throw new BadRequestException("post cannot be empty");
    }
    let newAttachments: string[] = [];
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
                    removeMention.map((ele) => toObjectId(ele)),
                  ],
                },
                mentions.map((ele) => toObjectId(ele)),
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
      throw new NotFoundException("invalid post");
    }
    return updatedPost;
  }
  //====================================
  // delete post
  async delete(postId: mongoose.Types.ObjectId, user: HUser) {
    const post = await this.postRepository.findById({
      id: postId,
    });
    if (!post || post.isDeleted) {
      throw new NotFoundException("Post not found");
    }
    if (!post.createdBy.equals(user._id)) {
      throw new ForbiddenRequestException("You are not allowed to delete");
    }
    const data = await this.postRepository.deleteOne({
      filter: { createdBy: user._id, _id: postId },
    });
    if (!data.deletedCount) {
      throw new NotFoundException("invalid message id");
    }
    await this.commentRepository.deleteMany({
      filter: { postId: post._id },
    });
    return data;
  }
  //====================================
  // react
  async react(
    user: HUser,
    { postId }: ReactDto["params"],
    { reaction }: ReactDto["body"],
  ) {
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
      throw new NotFoundException("this post not found");
    }
    const receiversIds = await this.realTimeGateway.realTimeService.getSockets({
      userId: (post.createdBy as unknown as HUser)._id,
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

export const postService = new PostService();
