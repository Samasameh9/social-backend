import { PrivacyPostEnum, ReactionEnum } from "./../../common/enum/post.enum";
import z from "zod";
import { LanguageEnum } from "../../common/enum/security.enum.js";
import { generalValidationFields } from "../../common/utilis/validation.js";

export const createPost = (lang: LanguageEnum) => {
  return z
    .object({
      body: z.strictObject({
        content: z.string().trim().min(3).max(5000).optional(),
        mentions: z
          .array(generalValidationFields.id(lang))
          .min(1)
          .max(5)
          .optional(),
        allowShare: z
          .stringbool({ truthy: ["true"], falsy: ["false"] })
          .default(true),
        privacy: z.coerce
          .number()
          .pipe(
            z.union([
              z.literal(PrivacyPostEnum.FRIEND),
              z.literal(PrivacyPostEnum.PUBLIC),
              z.literal(PrivacyPostEnum.ONLY_ME),
            ]),
          )
          .default(PrivacyPostEnum.PUBLIC),
      }),
      files: z.array(generalValidationFields.file(lang).optional()).optional(),
    })
    .superRefine((data, ctx) => {
      console.log(data);
      if (!data.body?.content?.length && !data.files?.length) {
        ctx.addIssue({
          code: "custom",
          path: ["content"],
          message: "Content is required",
        });
      }
      if (data.body?.mentions?.length) {
        data.body.mentions = [...new Set(data.body.mentions)];
      }
      // if (!Object.values(PrivacyPostEnum).includes(data.body.privacy)) {
      //   ctx.addIssue({
      //     code: "custom",
      //     path: ["privacy"],
      //     message: "invalid privacy",
      //   });
      // }
    });
};
export const update = (lang: LanguageEnum) => {
  return z
    .object({
      params: z.strictObject({
        postId: generalValidationFields.id(lang),
      }),
      body: z.strictObject({
        content: z.string().trim().min(3).max(5000).optional(),
        mentions: z
          .array(generalValidationFields.id(lang))
          .min(1)
          .max(5)
          .optional(),
        removeMention: z
          .array(generalValidationFields.id(lang))
          .min(1)
          .optional(),
        removeAttachments: z.array(z.string()).min(1).optional(),
        allowShare: z.coerce.boolean().default(true),
        privacy: z.coerce.number().default(PrivacyPostEnum.PUBLIC).optional(),
      }),
      files: z.array(generalValidationFields.file(lang).optional()).optional(),
    })
    .superRefine((data, ctx) => {
      console.log(data);

      if (data.body?.mentions?.length) {
        data.body.mentions = [...new Set(data.body.mentions)];
      }
      if (data.body?.removeMention?.length) {
        data.body.removeMention = [...new Set(data.body.removeMention)];
      }
      if (data.body?.removeAttachments?.length) {
        data.body.removeAttachments = [...new Set(data.body.removeAttachments)];
      }
    });
};
export const list = (lang: LanguageEnum) => {
  return z.object({
    query: z.strictObject({
      page: z.coerce.number().min(1),
      limit: z.coerce.number().min(1),
      search: z.string().optional(),
    }),
  });
};

export const react = (lang: LanguageEnum) => {
  return z.object({
    params: z.strictObject({
      postId: generalValidationFields.id(lang),
    }),
    body: z.strictObject({
      reaction: z.enum(ReactionEnum).default(ReactionEnum.LIKE),
    }),
  });
};
export const reactOnPost = (lang: LanguageEnum) => {
  return z.strictObject({
    postId: generalValidationFields.id(lang),
    reaction: z.coerce
      .number()
      .pipe(
        z.union([
          z.literal(ReactionEnum.CARE),
          z.literal(ReactionEnum.HAPPY),
          z.literal(ReactionEnum.LIKE),
          z.literal(ReactionEnum.LOVE),
          z.literal(ReactionEnum.SAD),
        ]),
      )
      .default(ReactionEnum.LIKE),
  });
};
export const getPost = (lang: LanguageEnum) => {
  return z.strictObject({
    postId: generalValidationFields.id(lang),
  });
};

export const posIdValidation = (lang: LanguageEnum) => {
  return z.object({
    params: z.strictObject({
      postId: generalValidationFields.id(lang),
    }),
  });
};
