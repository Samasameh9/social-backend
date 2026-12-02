import { Request } from "express";
import { bearerAuth } from "../../middleware/authentication.middleware.js";
import { TokenTypeEnum } from "../enum/security.enum.js";
import { HUser } from "../../DB/model/user.model.js";
import { jwtPayloadType } from "../service/token.service.js";



export const getGQLAuthenticationCredentials = async (
  ctx:any):Promise<{user:HUser,payload:jwtPayloadType}> => {
  const { user, payload } = ctx.req.raw;
  return { user, payload };
};

export const GQLAuthentication = async ({
  ctx,
  tokenType = TokenTypeEnum.ACCESS,
}: {
  ctx: any;
  tokenType?: TokenTypeEnum;
}):Promise<{user:HUser,payload:jwtPayloadType}> => {
  await bearerAuth({ req: ctx.req, tokenType: TokenTypeEnum.ACCESS });
  const { user, payload } = ctx.req;
  return { user, payload };
};
