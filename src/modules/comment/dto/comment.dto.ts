import z from "zod";
import { createComment, list, react, reply, update } from "../comment.validation.js";


export type CreateCommentDto=z.infer<ReturnType<typeof createComment>>
export type UpdateCommentDto=z.infer<ReturnType<typeof update>>
export type ListDto=z.infer<ReturnType<typeof list>>
export type ReactDto=z.infer<ReturnType<typeof react>>
export type ReplyDto=z.infer<ReturnType<typeof reply>>



