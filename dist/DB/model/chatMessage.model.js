"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatMessageModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const post_model_js_1 = require("./post.model.js");
const chatMessageSchema = new mongoose_1.default.Schema({
    seenBy: [
        { at: { type: Date, required: true } },
        { by: { type: mongoose_1.default.Types.ObjectId, ref: "user", required: true } },
    ],
    messageId: {
        type: mongoose_1.default.Types.ObjectId,
        ref: "chatMessage",
    },
    createdBy: { type: mongoose_1.default.Types.ObjectId, required: true, ref: "user" },
    chatId: {
        type: mongoose_1.default.Types.ObjectId,
        ref: "chat",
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
    mentions: [{ type: mongoose_1.default.Types.ObjectId, ref: "user" }],
    attachments: { type: [String] },
    reactions: [post_model_js_1.reactionSchema],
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
chatMessageSchema.virtual("replies", {
    localField: "_id",
    foreignField: "messageId",
    ref: "chatMessage",
});
exports.ChatMessageModel = mongoose_1.default.models.chatMessage ||
    mongoose_1.default.model("chatMessage", chatMessageSchema);
