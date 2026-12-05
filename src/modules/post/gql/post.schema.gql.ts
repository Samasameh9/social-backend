import * as PostGQLArgs from "./post.args.gql.js";
import * as postTypes from "./post.types.gql.js";
import { postResolver } from "./post.reolver.js";
export class PostGQLSchema {
  constructor() {}
  registerQuery() {
    return {
      getPost: {
        type:postTypes.onePostType,
        args:PostGQLArgs.getPost,
        resolve: postResolver.getPost
      },
    };
  }
  registerMutation() {
    return {
        reactOnPost: {
        type:postTypes.onePostType,
        args:PostGQLArgs.reactOnPost,
        resolve: postResolver.reactOnPost
      },
    };
  }
}
export const postGQLSchema = new PostGQLSchema();
