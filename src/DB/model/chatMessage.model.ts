import mongoose, { HydratedDocument } from "mongoose";
import { IComment } from "../../common/interface/comment.interface.js";
import { reactionSchema } from "./post.model.js";
import { IChatMessage } from "../../common/interface/chat.interface.js";
const chatMessageSchema = new mongoose.Schema<IChatMessage>(
  {
    seenBy: [
      { at: { type: Date, required: true } },
      { by: { type: mongoose.Types.ObjectId, ref: "user",required:true } },
    ],
    messageId: {
      type: mongoose.Types.ObjectId,
      ref: "chatMessage",
    },
    createdBy: { type: mongoose.Types.ObjectId, required: true, ref: "user" },
    chatId: {
      type: mongoose.Types.ObjectId,
      ref: "chat",
      required: true,
    },
    content: {
      type: String,
      minLength: 3,
      maxLength: 5000,
      required: function (this: IChatMessage) {
        return !this.attachments?.length;
      },
    },
    mentions: [{ type: mongoose.Types.ObjectId, ref: "user" }],
    attachments: { type: [String] },
    reactions: [reactionSchema],
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },

  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    strict: true,
    strictQuery: true,
  },
);
chatMessageSchema.virtual("replies", {
  localField: "_id",
  foreignField: "messageId",
  ref: "chatMessage",
});
export const ChatMessageModel =
  mongoose.models.chatMessage  ||
  mongoose.model<IChatMessage>("chatMessage", chatMessageSchema);
export type HChatMessage = HydratedDocument<IChatMessage>;
