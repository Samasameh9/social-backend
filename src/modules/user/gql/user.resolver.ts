import { getGQLAuthenticationCredentials } from "../../../common/utilis/gqlAuth.js";
import { userService, UserService } from "../user.service.js";

export class UserResolver {
  private userService: UserService;
  constructor() {
    this.userService = userService;
  }
  welcome = (parent: unknown, args: { name: string }, ctx: any) => {
    // authentication & authorization
    // validation
    // service
    return { name: args.name };
  };

  profile = async (parent: unknown, args: { name: string }, ctx: any) => {
    const { user } = await getGQLAuthenticationCredentials(ctx);
    const data = await this.userService.profile(user);
    return data.user;
  };
}

export const userResolver = new UserResolver();
