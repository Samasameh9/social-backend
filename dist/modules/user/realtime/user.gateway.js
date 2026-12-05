"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userGateway = exports.UserGateway = void 0;
const user_events_js_1 = require("./user.events.js");
class UserGateway {
    userEvent;
    constructor() {
        this.userEvent = user_events_js_1.userEvents;
    }
    registerEvents = (socket, io) => {
        socket.on("profile", async (data) => {
            await this.userEvent.profile(data, socket, io);
        });
    };
}
exports.UserGateway = UserGateway;
exports.userGateway = new UserGateway();
