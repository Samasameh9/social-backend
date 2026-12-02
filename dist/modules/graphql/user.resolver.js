"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userResolver = exports.UserResolver = void 0;
const user_service_js_1 = require("../user/user.service.js");
class UserResolver {
    userService;
    constructor() {
        this.userService = user_service_js_1.userService;
    }
    welcome = (parent, args, ctx) => {
        return { name: args.name };
    };
}
exports.UserResolver = UserResolver;
exports.userResolver = new UserResolver();
