import { GraphQLObjectType, GraphQLString } from "graphql";

export const getPostType =  new GraphQLObjectType({
          name: "OnePostResponse",
          fields: {
            content: { type: GraphQLString },
          },
        })