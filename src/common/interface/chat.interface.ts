import mongoose from "mongoose";
import { ChatTypeEnum } from "../enum/chat.enum.js";
import { IReaction } from "./post.interface.js";
import { IUser } from "./user.interface.js";

export interface IChat {
  participants: mongoose.Types.ObjectId[];
  createdBy: mongoose.Types.ObjectId;
  groupName?: string;
  groupImage?: string;
  type: ChatTypeEnum;
  isDeleted?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IChatMessage {
  createdBy: mongoose.Types.ObjectId | IUser;
  chatId: mongoose.Types.ObjectId | IChat;
  content?: string;
  attachments?: string[];
  reactions?: IReaction[];
  mentions?: mongoose.Types.ObjectId[];
  seenBy?: { at: Date; by: mongoose.Types.ObjectId | IUser }[];
  messageId?: mongoose.Types.ObjectId | IChatMessage;
  isDeleted?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
