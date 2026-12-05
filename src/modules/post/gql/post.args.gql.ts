import { GraphQLID, GraphQLNonNull } from "graphql";
import { ReactionGQLEnum } from "./post.types.gql.js";

export const getPost = {
  postId: { type: new GraphQLNonNull(GraphQLID) },
};

export const reactOnPost = {
  postId: { type: new GraphQLNonNull(GraphQLID) },
  reaction: { type: new GraphQLNonNull(ReactionGQLEnum) },
};
