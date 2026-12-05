import { UserService, userService } from './../user.service';
import { Server } from "socket.io";
import { IAuthSocket } from "../../../common/interface/auth.interface.js";

export class UserEvents {
    private userService:UserService
  constructor() {
    this.userService=userService
  }
  profile =async (data: any, socket: IAuthSocket, io: Server) => {
    try {
      console.log({ data });
    const user=  await this.userService.profile(socket.data.user)
      io.emit("sayHiBack", user);
    } catch (error) {
      socket.emit("custom_error", error);
    }
  };

}


export const userEvents=new UserEvents()