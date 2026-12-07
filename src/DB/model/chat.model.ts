import mongoose, { HydratedDocument } from "mongoose";
import { IComment } from "../../common/interface/comment.interface.js";
import { reactionSchema } from "./post.model.js";
import { IChat } from "../../common/interface/chat.interface.js";
import { ChatTypeEnum } from "../../common/enum/chat.enum.js";
const chatSchema = new mongoose.Schema<IChat>(
  {
    createdBy: { type: mongoose.Types.ObjectId, required: true, ref: "user" },
    participants: [
      {
        type: mongoose.Types.ObjectId,
        ref: "user",
        required: true,
      },
    ],
    groupName: {
      type: String,
      required: function (this: IChat) {
        return this.type == ChatTypeEnum.GROUP;
      },
    },
    groupImage: String,
    type: {
      type: Number,
      enum: ChatTypeEnum,
      default: ChatTypeEnum.INDIVIDUAL,
    },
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

chatSchema.virtual("messages", {
  localField: "_id",
  foreignField: "chatId",
  ref: "chatMessage",
});
export const ChatModel =
  mongoose.models.chat || mongoose.model<IChat>("chat", chatSchema);
export type HChat = HydratedDocument<IChat>;
