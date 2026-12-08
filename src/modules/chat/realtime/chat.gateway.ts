import { Server } from "socket.io";
import { IAuthSocket } from "../../../common/interface/auth.interface.js";
import { chatEvents, ChatEvents } from "./chat.events.js";

export class ChatGateway {
  private readonly chatEvent: ChatEvents;
  constructor() {
    this.chatEvent = chatEvents;
  }
  registerEvents = (socket: IAuthSocket, io: Server) => {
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

export const chatGateway = new ChatGateway();
