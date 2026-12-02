"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sayHiType = void 0;
const graphql_1 = require("graphql");
exports.sayHiType = new graphql_1.GraphQLObjectType({
    name: "SayHiResponse",
    fields: {
        name: { type: graphql_1.GraphQLString },
    },
});
