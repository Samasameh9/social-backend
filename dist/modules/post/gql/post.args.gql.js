"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reactOnPost = exports.getPost = void 0;
const graphql_1 = require("graphql");
const post_types_gql_js_1 = require("./post.types.gql.js");
exports.getPost = {
    postId: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
};
exports.reactOnPost = {
    postId: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
    reaction: { type: new graphql_1.GraphQLNonNull(post_types_gql_js_1.ReactionGQLEnum) },
};
