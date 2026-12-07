"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userResolver = exports.UserResolver = void 0;
const gqlAuth_js_1 = require("../../../common/utilis/gqlAuth.js");
const user_service_js_1 = require("../user.service.js");
class UserResolver {
    userService;
    constructor() {
        this.userService = user_service_js_1.userService;
    }
    welcome = (parent, args, ctx) => {
        return { name: args.name };
    };
    profile = async (parent, args, ctx) => {
        const { user } = await (0, gqlAuth_js_1.getGQLAuthenticationCredentials)(ctx);
        const data = await this.userService.profile(user);
        return data.user;
    };
}
exports.UserResolver = UserResolver;
exports.userResolver = new UserResolver();
