import { GraphQLObjectType, GraphQLSchema } from "graphql";
import { userGQLSchema } from "../user/index.js";
import { postGQLSchema } from "../post/index.js";
const query = new GraphQLObjectType({
  name: "ROOT_QUERY",
  description: "hh",
  fields: {
    ...userGQLSchema.registerQuery(),
    ...postGQLSchema.registerQuery(),

  },
});
const mutation = new GraphQLObjectType({
  name: "ROOT_Mutation",
  description: "hh",
  fields: {
    ...userGQLSchema.registerMutation(),
    ...postGQLSchema.registerMutation()
  },
});

export const schema = new GraphQLSchema({
  query,
  mutation,
});
