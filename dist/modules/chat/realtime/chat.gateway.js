"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatGateway = exports.ChatGateway = void 0;
const chat_events_js_1 = require("./chat.events.js");
class ChatGateway {
    chatEvent;
    constructor() {
        this.chatEvent = chat_events_js_1.chatEvents;
    }
    registerEvents = (socket, io) => {
        socket.on("sendMessage", async (data) => {
            await this.chatEvent.sendMessage(data, socket, io);
        });
        socket.on("join_room", async (data) => {
            await this.chatEvent.join_room(data, socket, io);
        });
        socket.on("sendGroupMessage", async (data) => {
            await this.chatEvent.sendGroupMessage(data, socket, io);
        });
        socket.on("disconnect", () => {
            this.chatEvent.offline(socket, io);
        });
        socket.on("online", async () => {
            await this.chatEvent.online(socket, io);
        });
        socket.on("user_typing", async (data) => {
            await this.chatEvent.user_typing(data, socket, io);
        });
    };
}
exports.ChatGateway = ChatGateway;
exports.chatGateway = new ChatGateway();
