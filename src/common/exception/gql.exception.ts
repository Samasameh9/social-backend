import { GraphQLError } from "graphql";
import { ApplicationException } from "./main.exception.js";

export const toGQLError=(error:ApplicationException)=>{
    throw new GraphQLError(error.message,{
        extensions:{
            status:error.status,
            stack:error.stack,
            cause:error.cause
        }
    })
}