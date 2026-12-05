import {
  GraphQLBoolean,
  GraphQLEnumType,
  GraphQLID,
  GraphQLInt,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import { UserType } from "../../user/index.js";
import {
  PrivacyPostEnum,
  ReactionEnum,
} from "../../../common/enum/post.enum.js";

export const PrivacyGQLEnum = new GraphQLEnumType({
  name: "PrivacyEnum",
  values: {
    PUBLIC: { value: PrivacyPostEnum.PUBLIC },
    ONLY_ME: { value: PrivacyPostEnum.ONLY_ME },
    FRIEND: { value: PrivacyPostEnum.FRIEND },
  },
});
export const ReactionGQLEnum = new GraphQLEnumType({
  name: "ReactionEnum",
  values: {
    CARE: { value: ReactionEnum.CARE },
    HAPPY: { value: ReactionEnum.HAPPY },
    LIKE: { value: ReactionEnum.LIKE },
    LOVE: { value: ReactionEnum.LOVE },
    SAD: { value: ReactionEnum.SAD },
  },
});
const oneReactionType = new GraphQLObjectType({
  name: "OneReactionResponse",
  fields: {
    createdBy: { type: new GraphQLNonNull(UserType) },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
    reaction: { type: new GraphQLNonNull(ReactionGQLEnum) },
  },
});

export const onePostType = new GraphQLObjectType({
  name: "OnePostResponse",
  fields: {
    _id: { type: new GraphQLNonNull(GraphQLID) },
    folderId: { type: new GraphQLNonNull(GraphQLInt) },
    createdBy: { type: new GraphQLNonNull(UserType) },
    content: { type: GraphQLString },
    attachments: { type: new GraphQLList(GraphQLString) },
    reactions: { type: new GraphQLList(oneReactionType) },
    mentions: { type: new GraphQLList(UserType) },
    privacy: { type: new GraphQLNonNull(PrivacyGQLEnum) },
    sharedBy: { type: new GraphQLList(UserType) },
    allowShare: { type: new GraphQLNonNull(GraphQLBoolean) },
    commentsCount: { type: GraphQLInt },
    isDeleted: { type: GraphQLBoolean },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
  },
});
export const getPostType = new GraphQLObjectType({
  name: "OnePostResponse",
  fields: {
    content: { type: GraphQLString },
  },
});
