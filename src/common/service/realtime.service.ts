import mongoose from "mongoose";
import { cachService, CachService } from "./cashe.service.js";
type UserIdType = mongoose.Types.ObjectId | string;
export class RealTimeService {
  private cachService: CachService;
  constructor() {
    this.cachService = cachService;
  }

  Key({ userId }: { userId: string | UserIdType }) {
    return `user:socket:${userId.toString()}`;
  }
  async addSocket({ userId, socket }: { userId: UserIdType; socket: string }) {
    return await this.cachService.addFCM({
      key: this.Key({ userId }),
      value: socket,
    });
  }
  async removeSocket({ userId, socket }: { userId: UserIdType; socket: string| string[] }) {
    return await this.cachService.removeFCM({
      key: this.Key({ userId }),
      value: socket as string,
    });
  }
  async getSockets({ userId }: { userId: UserIdType }) {
    return await this.cachService.getFCMs({ key: this.Key({ userId }) });
  }
  async hasSockets({ userId }: { userId: UserIdType }) {
    return await this.cachService.hasFCMs({ key: this.Key({ userId }) });
  }
}
export const realTimeService = new RealTimeService();
