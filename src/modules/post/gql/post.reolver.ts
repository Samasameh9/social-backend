import { GQLvalidation, validation } from '../../../middleware/validation.middleware';
import mongoose from "mongoose";
import { TokenTypeEnum } from "../../../common/enum/security.enum.js";
import {
  bearerAuth,
  GQLauthorization,
} from "../../../middleware/authentication.middleware.js";
import { postService, PostService } from "../post.service.js";
import { getGQLAuthenticationCredentials } from "../../../common/utilis/gqlAuth.js";
import { RoleEnum } from "../../../common/enum/user.enum.js";
import * as validators from '../post.validation'
import { ReactionEnum } from '../../../common/enum/post.enum.js';

export class PostResolver {
  private postService: PostService;
  constructor() {
    this.postService = postService;
  }
  getPost = async (parent: unknown, args: { postId: string }, ctx: any) => {
    const { user, payload } = await getGQLAuthenticationCredentials(ctx);
    await GQLauthorization(RoleEnum.ADMIN, user);
   const validationResult= await GQLvalidation<{postId:string}>(validators.getPost,args,ctx)
    return await this.postService.getSinglePost(
    validationResult.postId as unknown as mongoose.Types.ObjectId,
      user,
    );
  };
  reactOnPost=async(parent:unknown,{postId,reaction}:{postId:string,reaction:ReactionEnum},ctx:any)=>{
   const { user, payload } = await getGQLAuthenticationCredentials(ctx);
    await GQLauthorization(RoleEnum.ADMIN, user);
   const validationResult= await GQLvalidation<{postId:string}>(validators.reactOnPost,{postId,reaction},ctx)
    return await this.postService.react(
      user,
      {postId:validationResult.postId},
      {reaction}
    );
  }
}

export const postResolver = new PostResolver();
