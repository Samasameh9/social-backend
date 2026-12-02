"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const post_model_js_1 = require("./post.model.js");
const commentSchema = new mongoose_1.default.Schema({
    createdBy: { type: mongoose_1.default.Types.ObjectId, required: true, ref: "user" },
    postId: {
        type: mongoose_1.default.Types.ObjectId,
        ref: "post",
        required: true,
    },
    content: {
        type: String,
        minLength: 3,
        maxLength: 5000,
        required: function () {
            return !this.attachments?.length;
        },
    },
    folderId: { type: Number, required: true },
    mentions: [{ type: mongoose_1.default.Types.ObjectId, ref: "user" }],
    attachments: { type: [String] },
    reactions: [post_model_js_1.reactionSchema],
    commentId: {
        type: mongoose_1.default.Types.ObjectId,
        ref: "comment",
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
    strict: true,
    strictQuery: true,
});
commentSchema.virtual("replies", {
    localField: "_id",
    foreignField: "commentId",
    ref: "comment",
    justOne: true,
});
exports.CommentModel = mongoose_1.default.models.comment || mongoose_1.default.model("comment", commentSchema);
