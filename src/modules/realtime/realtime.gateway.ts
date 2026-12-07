import { ChatGateway, chatGateway } from './../chat/realtime/chat.gateway';
import {
  RealTimeService,
  realTimeService,
} from "./../../common/service/realtime.service";
import {
  TokenService,
  tokenService,
} from "./../../common/service/token.service";
import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { TokenTypeEnum } from "../../common/enum/security.enum.js";
import { UnauthorizedException } from "../../common/exception/domain.exception.js";
import { IAuthSocket } from "../../common/interface/auth.interface.js";
import { userGateway } from "../user/index.js";

export class RealTimeGateway {
  private io!: Server;
  private readonly tokenService: TokenService;
  public readonly realTimeService: RealTimeService;
  private readonly chatGateway: ChatGateway;

  constructor() {
    this.tokenService = tokenService;
    this.realTimeService = realTimeService;
    this.chatGateway=chatGateway
  }
  getIo(){
    return this.io
  }
  authentication = async (socket: IAuthSocket, next: Function) => {
    try {
      const authorization =
        socket.handshake?.auth?.authorization ??
        socket.handshake?.headers?.authorization;
      if (!authorization) {
        throw new UnauthorizedException();
      }
      socket.data = await this.tokenService.decodeToken({
        authorization,
        tokenType: TokenTypeEnum.ACCESS,
      });
      await this.realTimeService.addSocket({
        userId: socket.data.user._id,
        socket: socket.id,
      });
      next();
    } catch (error) {
      next(error);
    }
  };

  initializeIo(httpServer: HttpServer) {
    this.io = new Server(httpServer, { cors: { origin: "*" } });

    this.io?.use(this.authentication);

    this.io.on("connection", async (socket: IAuthSocket) => {
      userGateway.registerEvents(socket, this.io);
      chatGateway.registerEvents(socket,this.io)
      socket.on("disconnect", async () => {
        await this.realTimeService.removeSocket({
          userId: socket.data.user._id,
          socket: socket.id,
        });
        const connectedSockets =
          (await this.realTimeService.getSockets({
            userId: socket.data.user._id,
          })) ?? [];
        if (!connectedSockets?.length) {
          this.io.emit("offline", { userId: socket.data.user._id });
        }
      });
    });
  }
}

export const realTimeGateway = new RealTimeGateway();
