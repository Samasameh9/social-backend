import mongoose, { HydratedDocument } from "mongoose";
import { IComment } from "../../common/interface/comment.interface.js";
import { reactionSchema } from "./post.model.js";
const commentSchema = new mongoose.Schema<IComment>(
  {
    createdBy: { type: mongoose.Types.ObjectId, required: true, ref: "user" },
    postId: {
      type: mongoose.Types.ObjectId,
      ref: "post",
      required: true,
    },
    content: {
      type: String,
      minLength: 3,
      maxLength: 5000,
      required: function (): boolean {
        return !this.attachments?.length;
      },
    },
    folderId: { type: Number, required: true },
    mentions: [{ type: mongoose.Types.ObjectId, ref: "user" }],
    attachments: { type: [String] },
    reactions: [reactionSchema],
    commentId: {
      type: mongoose.Types.ObjectId,
      ref: "comment",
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

commentSchema.virtual("replies", {
  localField: "_id",
  foreignField: "commentId",
  ref: "comment",
  justOne: true,
});

export const CommentModel =
  mongoose.models.comment || mongoose.model<IComment>("comment", commentSchema);
export type HComment = HydratedDocument<IComment>;
