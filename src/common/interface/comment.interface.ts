import mongoose from "mongoose";
import { IReaction } from "./post.interface.js";

export interface IComment {
  folderId?:number;
  createdBy: mongoose.Types.ObjectId;
  postId: mongoose.Types.ObjectId ;
  content?: string;
  attachments?: string[];
  reactions? : IReaction[];
  mentions?:mongoose.Types.ObjectId[];
  commentId?: mongoose.Types.ObjectId| IComment;
  isDeleted?: boolean;
  createdAt?:Date;
  updatedAt?:Date;
}
