import { GraphQLID, GraphQLNonNull } from "graphql";

 export const getPost ={
          postId: { type: new GraphQLNonNull(GraphQLID) },
        }