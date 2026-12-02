"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.react = exports.list = exports.update = exports.reply = exports.createComment = void 0;
const validation_1 = require("./../../common/utilis/validation");
const post_enum_1 = require("./../../common/enum/post.enum");
const zod_1 = __importDefault(require("zod"));
const createComment = (lang) => {
    return zod_1.default
        .object({
        body: zod_1.default.strictObject({
            content: zod_1.default.string().trim().min(3).max(5000).optional(),
            mentions: zod_1.default
                .array(validation_1.generalValidationFields.id(lang))
                .min(1)
                .max(5)
                .optional(),
        }),
        params: zod_1.default.strictObject({
            postId: validation_1.generalValidationFields.id(lang),
        }),
        files: zod_1.default.array(validation_1.generalValidationFields.file(lang).optional()).optional(),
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
    });
};
exports.createComment = createComment;
const reply = (lang) => {
    return zod_1.default
        .object({
        body: zod_1.default.strictObject({
            content: zod_1.default.string().trim().min(3).max(5000).optional(),
            mentions: zod_1.default
                .array(validation_1.generalValidationFields.id(lang))
                .min(1)
                .max(5)
                .optional(),
            commentId: validation_1.generalValidationFields.id(lang),
            FCM: zod_1.default.string().optional(),
        }),
        params: zod_1.default.strictObject({
            postId: validation_1.generalValidationFields.id(lang),
        }),
        files: zod_1.default.array(validation_1.generalValidationFields.file(lang).optional()).optional(),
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
    });
};
exports.reply = reply;
const update = (lang) => {
    return zod_1.default
        .object({
        params: zod_1.default.strictObject({
            postId: validation_1.generalValidationFields.id(lang),
        }),
        body: zod_1.default.strictObject({
            content: zod_1.default.string().trim().min(3).max(5000).optional(),
            mentions: zod_1.default
                .array(validation_1.generalValidationFields.id(lang))
                .min(1)
                .max(5)
                .optional(),
            removeMention: zod_1.default
                .array(validation_1.generalValidationFields.id(lang))
                .min(1)
                .optional(),
            removeAttachments: zod_1.default.array(zod_1.default.string()).min(1).optional(),
            allowShare: zod_1.default.coerce.boolean().default(true),
            privacy: zod_1.default.coerce.number().default(post_enum_1.PrivacyPostEnum.PUBLIC).optional(),
        }),
        files: zod_1.default.array(validation_1.generalValidationFields.file(lang).optional()).optional(),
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
exports.update = update;
const list = (lang) => {
    return zod_1.default.object({
        query: zod_1.default.strictObject({
            page: zod_1.default.coerce.number().min(1),
            limit: zod_1.default.coerce.number().min(1),
            search: zod_1.default.string().optional()
        }),
        params: zod_1.default.strictObject({
            postId: validation_1.generalValidationFields.id(lang)
        })
    });
};
exports.list = list;
const react = (lang) => {
    return zod_1.default.object({
        params: zod_1.default.strictObject({
            postId: validation_1.generalValidationFields.id(lang),
        }),
        body: zod_1.default.strictObject({
            reaction: zod_1.default.enum(post_enum_1.ReactionEnum).default(post_enum_1.ReactionEnum.LIKE)
        }),
    });
};
exports.react = react;
