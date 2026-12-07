"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.realTimeGateway = exports.RealTimeGateway = void 0;
const chat_gateway_1 = require("./../chat/realtime/chat.gateway");
const realtime_service_1 = require("./../../common/service/realtime.service");
const token_service_1 = require("./../../common/service/token.service");
const socket_io_1 = require("socket.io");
const security_enum_js_1 = require("../../common/enum/security.enum.js");
const domain_exception_js_1 = require("../../common/exception/domain.exception.js");
const index_js_1 = require("../user/index.js");
class RealTimeGateway {
    io;
    tokenService;
    realTimeService;
    chatGateway;
    constructor() {
        this.tokenService = token_service_1.tokenService;
        this.realTimeService = realtime_service_1.realTimeService;
        this.chatGateway = chat_gateway_1.chatGateway;
    }
    getIo() {
        return this.io;
    }
    authentication = async (socket, next) => {
        try {
            const authorization = socket.handshake?.auth?.authorization ??
                socket.handshake?.headers?.authorization;
            if (!authorization) {
                throw new domain_exception_js_1.UnauthorizedException();
            }
            socket.data = await this.tokenService.decodeToken({
                authorization,
                tokenType: security_enum_js_1.TokenTypeEnum.ACCESS,
            });
            await this.realTimeService.addSocket({
                userId: socket.data.user._id,
                socket: socket.id,
            });
            next();
        }
        catch (error) {
            next(error);
        }
    };
    initializeIo(httpServer) {
        this.io = new socket_io_1.Server(httpServer, { cors: { origin: "*" } });
        this.io?.use(this.authentication);
        this.io.on("connection", async (socket) => {
            index_js_1.userGateway.registerEvents(socket, this.io);
            chat_gateway_1.chatGateway.registerEvents(socket, this.io);
            socket.on("disconnect", async () => {
                await this.realTimeService.removeSocket({
                    userId: socket.data.user._id,
                    socket: socket.id,
                });
                const connectedSockets = (await this.realTimeService.getSockets({
                    userId: socket.data.user._id,
                })) ?? [];
                if (!connectedSockets?.length) {
                    this.io.emit("offline", { userId: socket.data.user._id });
                }
            });
        });
    }
}
exports.RealTimeGateway = RealTimeGateway;
exports.realTimeGateway = new RealTimeGateway();
