"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatEvents = exports.ChatEvents = void 0;
const realtime_service_1 = require("./../../../common/service/realtime.service");
const chat_service_js_1 = require("../chat.service.js");
const validation_middleware_js_1 = require("../../../middleware/validation.middleware.js");
const chat_validation_js_1 = require("../chat.validation.js");
const authentication_middleware_js_1 = require("../../../middleware/authentication.middleware.js");
const user_enum_js_1 = require("../../../common/enum/user.enum.js");
class ChatEvents {
    chatService;
    realTimeService;
    constructor() {
        this.chatService = chat_service_js_1.chatService;
        this.realTimeService = realtime_service_1.realTimeService;
    }
    sendMessage = async ({ content, sendTo }, socket, io) => {
        try {
            await (0, authentication_middleware_js_1.SocketAuthorization)(user_enum_js_1.RoleEnum.USER, socket.data.user);
            const validationResult = await (0, validation_middleware_js_1.Socketvalidation)(chat_validation_js_1.sendMessage, socket, {
                content,
                sendTo,
            });
            await this.chatService.sendMessage(validationResult, socket.data.user);
            const senderIds = await this.realTimeService.getSockets({
                userId: socket.data.user._id,
            });
            const receiverIds = await this.realTimeService.getSockets({
                userId: sendTo,
            });
            if (senderIds?.length) {
                io.to(senderIds).emit("successMessage", { content, sendTo });
            }
            if (receiverIds?.length) {
                socket
                    .to(receiverIds)
                    .emit("newMessage", { content, from: socket.data.user });
            }
            else {
            }
        }
        catch (error) {
            console.log("sendMessage error:", error);
            socket.emit("custom_error", { message: error.message });
        }
    };
    sendGroupMessage = async ({ content, groupId }, socket, io) => {
        try {
            await this.chatService.sendGroupMessage({ content, groupId }, socket.data.user);
            io.to(groupId).emit("newMessage", {
                content,
                from: socket.data.user,
                groupId,
            });
        }
        catch (error) {
            socket.emit("custom_error", { message: error.message });
        }
    };
    join_room = async ({ roomId }, socket, io) => {
        try {
            const result = await this.chatService.join_room(roomId, socket.data.user);
            socket.join(roomId);
            console.log("joined room");
        }
        catch (error) {
            socket.emit("custom_error", { message: error.message });
        }
    };
    offline = async (socket, io) => {
        try {
            const isOffline = await this.chatService.offline(socket.data.user, socket.id);
            if (isOffline) {
                io.emit("user_status", {
                    userId: String(socket.data.user._id),
                    isOnline: false,
                    lastSeen: new Date(),
                });
            }
        }
        catch (error) {
            console.log("offline error:", error);
        }
    };
    online = async (socket, io) => {
        try {
            const isOnline = await this.chatService.online(socket.data.user);
            if (isOnline) {
                io.emit("user_status", {
                    userId: String(socket.data.user._id),
                    isOnline: true,
                    lastSeen: null,
                });
            }
        }
        catch (error) {
            console.log("online error:", error);
        }
    };
    user_typing = async ({ sendTo, isTyping }, socket, io) => {
        try {
            await this.chatService.user_typing({ sendTo, isTyping }, socket);
        }
        catch (error) {
            socket.emit("custom_error", { message: error.message });
        }
    };
}
exports.ChatEvents = ChatEvents;
exports.chatEvents = new ChatEvents();
