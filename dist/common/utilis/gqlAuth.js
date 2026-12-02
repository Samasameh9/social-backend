"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GQLAuthentication = exports.getGQLAuthenticationCredentials = void 0;
const authentication_middleware_js_1 = require("../../middleware/authentication.middleware.js");
const security_enum_js_1 = require("../enum/security.enum.js");
const getGQLAuthenticationCredentials = async (ctx) => {
    const { user, payload } = ctx.req.raw;
    return { user, payload };
};
exports.getGQLAuthenticationCredentials = getGQLAuthenticationCredentials;
const GQLAuthentication = async ({ ctx, tokenType = security_enum_js_1.TokenTypeEnum.ACCESS, }) => {
    await (0, authentication_middleware_js_1.bearerAuth)({ req: ctx.req, tokenType: security_enum_js_1.TokenTypeEnum.ACCESS });
    const { user, payload } = ctx.req;
    return { user, payload };
};
exports.GQLAuthentication = GQLAuthentication;
