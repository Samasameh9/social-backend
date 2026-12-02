import z from "zod";
import { createPost, list, react, update } from "../post.validation.js";


export type CreatePostDto=z.infer<ReturnType<typeof createPost>>
export type UpdatePostDto=z.infer<ReturnType<typeof update>>
export type ListDto=z.infer<ReturnType<typeof list>>
export type ReactDto=z.infer<ReturnType<typeof react>>


