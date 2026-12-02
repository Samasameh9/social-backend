"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.schema = void 0;
const graphql_1 = require("graphql");
const index_js_1 = require("../user/index.js");
const index_js_2 = require("../post/index.js");
const query = new graphql_1.GraphQLObjectType({
    name: "ROOT_QUERY",
    description: "hh",
    fields: {
        ...index_js_1.userGQLSchema.registerQuery(),
        ...index_js_2.postGQLSchema.registerQuery(),
    },
});
const mutation = new graphql_1.GraphQLObjectType({
    name: "ROOT_Mutation",
    description: "hh",
    fields: {
        ...index_js_1.userGQLSchema.registerMutation(),
        ...index_js_2.postGQLSchema.registerMutation()
    },
});
exports.schema = new graphql_1.GraphQLSchema({
    query,
    mutation,
});
