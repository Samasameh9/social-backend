"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const chat_enum_js_1 = require("../../common/enum/chat.enum.js");
const chatSchema = new mongoose_1.default.Schema({
    createdBy: { type: mongoose_1.default.Types.ObjectId, required: true, ref: "user" },
    participants: [
        {
            type: mongoose_1.default.Types.ObjectId,
            ref: "user",
            required: true,
        },
    ],
    groupName: {
        type: String,
        required: function () {
            return this.type == chat_enum_js_1.ChatTypeEnum.GROUP;
        },
    },
    groupImage: String,
    type: {
        type: Number,
        enum: chat_enum_js_1.ChatTypeEnum,
        default: chat_enum_js_1.ChatTypeEnum.INDIVIDUAL,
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
chatSchema.virtual("messages", {
    localField: "_id",
    foreignField: "chatId",
    ref: "chatMessage",
});
exports.ChatModel = mongoose_1.default.models.chat || mongoose_1.default.model("chat", chatSchema);
