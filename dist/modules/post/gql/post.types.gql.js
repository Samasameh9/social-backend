"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPostType = exports.onePostType = exports.ReactionGQLEnum = exports.PrivacyGQLEnum = void 0;
const graphql_1 = require("graphql");
const index_js_1 = require("../../user/index.js");
const post_enum_js_1 = require("../../../common/enum/post.enum.js");
exports.PrivacyGQLEnum = new graphql_1.GraphQLEnumType({
    name: "PrivacyEnum",
    values: {
        PUBLIC: { value: post_enum_js_1.PrivacyPostEnum.PUBLIC },
        ONLY_ME: { value: post_enum_js_1.PrivacyPostEnum.ONLY_ME },
        FRIEND: { value: post_enum_js_1.PrivacyPostEnum.FRIEND },
    },
});
exports.ReactionGQLEnum = new graphql_1.GraphQLEnumType({
    name: "ReactionEnum",
    values: {
        CARE: { value: post_enum_js_1.ReactionEnum.CARE },
        HAPPY: { value: post_enum_js_1.ReactionEnum.HAPPY },
        LIKE: { value: post_enum_js_1.ReactionEnum.LIKE },
        LOVE: { value: post_enum_js_1.ReactionEnum.LOVE },
        SAD: { value: post_enum_js_1.ReactionEnum.SAD },
    },
});
const oneReactionType = new graphql_1.GraphQLObjectType({
    name: "OneReactionResponse",
    fields: {
        createdBy: { type: new graphql_1.GraphQLNonNull(index_js_1.UserType) },
        createdAt: { type: graphql_1.GraphQLString },
        updatedAt: { type: graphql_1.GraphQLString },
        reaction: { type: new graphql_1.GraphQLNonNull(exports.ReactionGQLEnum) },
    },
});
exports.onePostType = new graphql_1.GraphQLObjectType({
    name: "OnePostResponse",
    fields: {
        _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
        folderId: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLInt) },
        createdBy: { type: new graphql_1.GraphQLNonNull(index_js_1.UserType) },
        content: { type: graphql_1.GraphQLString },
        attachments: { type: new graphql_1.GraphQLList(graphql_1.GraphQLString) },
        reactions: { type: new graphql_1.GraphQLList(oneReactionType) },
        mentions: { type: new graphql_1.GraphQLList(index_js_1.UserType) },
        privacy: { type: new graphql_1.GraphQLNonNull(exports.PrivacyGQLEnum) },
        sharedBy: { type: new graphql_1.GraphQLList(index_js_1.UserType) },
        allowShare: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLBoolean) },
        commentsCount: { type: graphql_1.GraphQLInt },
        isDeleted: { type: graphql_1.GraphQLBoolean },
        createdAt: { type: graphql_1.GraphQLString },
        updatedAt: { type: graphql_1.GraphQLString },
    },
});
exports.getPostType = new graphql_1.GraphQLObjectType({
    name: "OnePostResponse",
    fields: {
        content: { type: graphql_1.GraphQLString },
    },
});
