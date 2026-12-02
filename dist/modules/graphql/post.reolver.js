"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postResolver = exports.PostResolver = void 0;
const authentication_middleware_js_1 = require("../../middleware/authentication.middleware.js");
const post_service_js_1 = require("../post/post.service.js");
const gqlAuth_js_1 = require("../../common/utilis/gqlAuth.js");
const user_enum_js_1 = require("../../common/enum/user.enum.js");
class PostResolver {
    postService;
    constructor() {
        this.postService = post_service_js_1.postService;
    }
    getPost = async (parent, args, ctx) => {
        const { user, payload } = await (0, gqlAuth_js_1.getGQLAuthenticationCredentials)(ctx);
        await (0, authentication_middleware_js_1.GQLauthorization)(user_enum_js_1.RoleEnum.ADMIN, user);
        return await this.postService.getSinglePost(args.postId, user);
    };
}
exports.PostResolver = PostResolver;
exports.postResolver = new PostResolver();
