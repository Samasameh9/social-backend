"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userEvents = exports.UserEvents = void 0;
const user_service_1 = require("./../user.service");
class UserEvents {
    userService;
    constructor() {
        this.userService = user_service_1.userService;
    }
    profile = async (data, socket, io) => {
        try {
            console.log({ data });
            const user = await this.userService.profile(socket.data.user);
            io.emit("sayHiBack", user);
        }
        catch (error) {
            socket.emit("custom_error", error);
        }
    };
}
exports.UserEvents = UserEvents;
exports.userEvents = new UserEvents();
