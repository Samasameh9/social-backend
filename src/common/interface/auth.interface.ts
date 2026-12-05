import { Socket } from "socket.io";
import { HUser } from "../../DB/model/user.model.js";
import { jwtPayloadType } from "../service/token.service.js";

export interface IAuth {
  user: HUser;
  payload: jwtPayloadType;
}
export interface IAuthSocket extends Socket {
  data: IAuth;
}
