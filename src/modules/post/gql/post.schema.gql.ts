import * as PostGQLArgs from "./post.args.gql.js";
import * as PostGQLTypes from "./post.types.gql.js";
import { postResolver } from "./post.reolver.js";
export class PostGQLSchema {
  constructor() {}
  registerQuery() {
    return {
      getPost: {
        type:PostGQLTypes.getPostType,
        args:PostGQLArgs.getPost,
        resolve: postResolver.getPost
      },
    };
  }
  registerMutation() {
    return {};
  }
}
export const postGQLSchema = new PostGQLSchema();
