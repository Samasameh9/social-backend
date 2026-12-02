"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPostType = void 0;
const graphql_1 = require("graphql");
exports.getPostType = new graphql_1.GraphQLObjectType({
    name: "OnePostResponse",
    fields: {
        content: { type: graphql_1.GraphQLString },
    },
});
