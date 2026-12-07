import { NextFunction, Request, Response } from "express";
import { LanguageEnum } from "../common/enum/security.enum.js";
import { BadRequestException } from "../common/exception/domain.exception.js";
import type { ZodType } from "zod";
import { GraphQLError } from "graphql";
import { toGQLError } from "../common/exception/gql.exception.js";
import { IAuthSocket } from "../common/interface/auth.interface.js";

type validationInputType = (lang: LanguageEnum) => ZodType;
export const validation = (schema: validationInputType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const lang = Number(req.headers["accept-language"] ?? LanguageEnum.EN);
    const validationResult = schema(lang).safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
      files: req.files,
      file: req.file,
    });
    if (!validationResult.success) {
      throw new BadRequestException(
        "validation Error",
        validationResult.error.issues,
      );
    }
    req.validate = validationResult.data;
    next();
  };
};

export const GQLvalidation = async <T>(
  schema: validationInputType,
  ctx: any,
  args: T,
): Promise<T> => {
  const lang = Number(ctx.req.headers["accept-language"] ?? LanguageEnum.EN);
  const validationResult = schema(lang).safeParse(args);
  if (!validationResult.success) {
    throw toGQLError(
      new BadRequestException(
        "validation error",
        validationResult.error.issues,
      ),
    );
  }
  return validationResult.data as T;
};

export const Socketvalidation = async <T>(
  schema: validationInputType,
  socket: IAuthSocket,
  args: T,
): Promise<T> => {
  const lang = Number(socket.handshake.headers["accept-language"] ?? LanguageEnum.EN);
  const validationResult = schema(lang).safeParse(args);
  if (!validationResult.success) {
     throw new BadRequestException(
        "validation error",
        validationResult.error.issues,
      )}
  return validationResult.data as T;
};
