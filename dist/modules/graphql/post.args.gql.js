"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPost = void 0;
const graphql_1 = require("graphql");
exports.getPost = {
    postId: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
};
