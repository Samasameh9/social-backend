import {
  RealTimeService,
  realTimeService,
} from "./../../../common/service/realtime.service";
import {
  CachService,
  cachService,
} from "./../../../common/service/cashe.service";
import { Server } from "socket.io";
import { IAuthSocket } from "../../../common/interface/auth.interface.js";
import { chatService, ChatService } from "../chat.service.js";
import { Socketvalidation } from "../../../middleware/validation.middleware.js";
import { sendMessage } from "../chat.validation.js";
import { SocketAuthorization } from "../../../middleware/authentication.middleware.js";
import { RoleEnum } from "../../../common/enum/user.enum.js";

export class ChatEvents {
  private chatService: ChatService;
  private realTimeService: RealTimeService;
  constructor() {
    this.chatService = chatService;
    this.realTimeService = realTimeService;
  }
  sendMessage = async (
    { content, sendTo }: { content: string; sendTo: string },
    socket: IAuthSocket,
    io: Server,
  ) => {
    try {
      await SocketAuthorization(RoleEnum.USER, socket.data.user);
      const validationResult = await Socketvalidation(sendMessage, socket, {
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
      } else {
        //notification
      }
    } catch (error: any) {
      console.log("sendMessage error:", error);
      socket.emit("custom_error", { message: error.message });
    }
  };
  sendGroupMessage = async (
    { content, groupId }: { content: string; groupId: string },
    socket: IAuthSocket,
    io: Server,
  ) => {
    try {
      await this.chatService.sendGroupMessage(
        { content, groupId },
        socket.data.user,
      );
      io.to(groupId).emit("newMessage", {
        content,
        from: socket.data.user,
        groupId,
      });
    } catch (error: any) {
      socket.emit("custom_error", { message: error.message });
    }
  };
  join_room = async (
    { roomId }: { roomId: string },
    socket: IAuthSocket,
    io: Server,
  ) => {
    try {
      const result = await this.chatService.join_room(roomId, socket.data.user);
      socket.join(roomId);
      console.log("joined room");
    } catch (error: any) {
      socket.emit("custom_error", { message: error.message });
    }
  };
  offline = async (socket: IAuthSocket, io: Server) => {
    try {
      const isOffline = await this.chatService.offline(
        socket.data.user,
        socket.id,
      );

      if (isOffline) {
        io.emit("user_status", {
          userId: String(socket.data.user._id),
          isOnline: false,
          lastSeen: new Date(),
        });
      }
    } catch (error: any) {
      console.log("offline error:", error);
    }
  };

  online = async (socket: IAuthSocket, io: Server) => {
    try {
      const isOnline = await this.chatService.online(socket.data.user);

      if (isOnline) {
        io.emit("user_status", {
          userId: String(socket.data.user._id),
          isOnline: true,
          lastSeen: null,
        });
      }
    } catch (error: any) {
      console.log("online error:", error);
    }
  };

  user_typing = async (
    { sendTo, isTyping }: { sendTo: string; isTyping: boolean },
    socket: IAuthSocket,
    io: Server,
  ) => {
    try {
      await this.chatService.user_typing({ sendTo, isTyping }, socket);
    } catch (error: any) {
      socket.emit("custom_error", { message: error.message });
    }
  };
}

export const chatEvents = new ChatEvents();
