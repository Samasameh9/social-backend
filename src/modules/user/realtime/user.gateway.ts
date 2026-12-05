import { Server } from "socket.io";
import { IAuthSocket } from "../../../common/interface/auth.interface.js";
import { userEvents, UserEvents } from "./user.events.js";

export class UserGateway {
  private readonly userEvent: UserEvents;
  constructor() {
    this.userEvent = userEvents;
  }
  registerEvents = (socket: IAuthSocket, io: Server) => {
    socket.on("profile", async (data) => {
      await this.userEvent.profile(data, socket, io);
    });
  };
}

export const userGateway = new UserGateway();
