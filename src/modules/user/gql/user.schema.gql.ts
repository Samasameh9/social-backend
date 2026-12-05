import { GraphQLString } from "graphql";
import * as UserGQLTypes from "./user.types.gql.js";
import * as UserGQLArgs from "./user.args.gql.js";
import { UserResolver, userResolver } from "./user.resolver.js";

export class UserGQLSchema {
   private userResolver: UserResolver;
  constructor() {
    this.userResolver = userResolver;
  }
  registerQuery() {
    return {
      sayHi: {
        type: GraphQLString,
        args: UserGQLArgs.sayHi,
        resolve: userResolver.welcome,
      },
      profile: {
        type: UserGQLTypes.UserType,
        resolve: this.userResolver.profile
      },
    };
  }
  registerMutation() {
    return {
      sayHi: {
        type: GraphQLString,
        args: UserGQLArgs.sayHi,
        resolve: userResolver.welcome,
      },
    };
  }
}
export const userGQLSchema = new UserGQLSchema();
