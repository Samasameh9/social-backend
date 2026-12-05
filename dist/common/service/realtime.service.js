"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.realTimeService = exports.RealTimeService = void 0;
const cashe_service_js_1 = require("./cashe.service.js");
class RealTimeService {
    cachService;
    constructor() {
        this.cachService = cashe_service_js_1.cachService;
    }
    Key({ userId }) {
        return `user:socket:${userId.toString()}`;
    }
    async addSocket({ userId, socket }) {
        return await this.cachService.addFCM({
            key: this.Key({ userId }),
            value: socket,
        });
    }
    async removeSocket({ userId, socket }) {
        return await this.cachService.removeFCM({
            key: this.Key({ userId }),
            value: socket,
        });
    }
    async getSockets({ userId }) {
        return await this.cachService.getFCMs({ key: this.Key({ userId }) });
    }
    async hasSockets({ userId }) {
        return await this.cachService.hasFCMs({ key: this.Key({ userId }) });
    }
}
exports.RealTimeService = RealTimeService;
exports.realTimeService = new RealTimeService();
