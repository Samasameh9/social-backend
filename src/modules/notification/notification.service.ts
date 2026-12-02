import { NotificationRepository } from "./../../common/repository/notification.repository";
import { App, cert, initializeApp } from "firebase-admin";
import { getMessaging } from "firebase-admin/messaging";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import mongoose from "mongoose";
import {
  cachService,
  CachService,
} from "../../common/service/cashe.service.js";
import { NotificationTypeEnum } from "../../common/enum/notifaction.enum.js";
import { NotFoundException } from "../../common/exception/domain.exception.js";
type UserIdType = mongoose.Types.ObjectId | string;
export class NotificationService {
  private client: App;
  private cachService: CachService;
  private notificationRepository: NotificationRepository;
  constructor() {
    this.cachService = cachService;
    this.notificationRepository = new NotificationRepository(),
      (this.client = initializeApp({
        credential: cert(
          JSON.parse(
            readFileSync(
              resolve(
                "./src/config/socialapp00-firebase-adminsdk-fbsvc-35387d08dc.json",
              ),
            ) as unknown as string,
          ),
        ),
      }));
  }
  Key({ userId }: { userId: string | UserIdType }) {
    return `user:FCM:${userId.toString()}`;
  }
  async addFCM({ userId, FCM }: { userId: UserIdType; FCM: string }) {
    return await this.cachService.addFCM({
      key: this.Key({ userId }),
      value: FCM,
    });
  }
  async removeFCM({ userId, FCM }: { userId: UserIdType; FCM: string }) {
    return await this.cachService.removeFCM({
      key: this.Key({ userId }),
      value: FCM,
    });
  }
  async getFCMs({ userId }: { userId: UserIdType }) {
    return await this.cachService.getFCMs({ key: this.Key({ userId }) });
  }
  async hasFCMs({ userId }: { userId: UserIdType }) {
    return await this.cachService.hasFCMs({ key: this.Key({ userId }) });
  }
  async sendNotification({
    token,
    notification,
  }: {
    token: string;
    notification: { title: string; body: string; imageUrl?: string };
  }) {
    return await getMessaging(this.client).send({
      token,
      notification,
    });
  }
  async sendNotifications({
    tokens,
    notification,
  }: {
    tokens: string[];
    notification: { title: string; body: string; imageUrl?: string };
  }) {
    return await Promise.allSettled(
      tokens.map((token) => this.sendNotification({ token, notification })),
    );
  }

  async create({
    sender_id,
    recipient_id,
    type = NotificationTypeEnum.MESSAGE,
    comment_id
  }: {
    sender_id: mongoose.Types.ObjectId;
    recipient_id: mongoose.Types.ObjectId;
    type?: NotificationTypeEnum;
     comment_id:mongoose.Types.ObjectId
  }) {
    if (sender_id.equals(recipient_id)) return null;

    return await this.notificationRepository.createOne({
      data: { sender_id, recipient_id, type,comment_id },
    });
  }

  async getAll(
    userId: mongoose.Types.ObjectId,
    { page = 1, limit = 10 }: { page?: number; limit?: number },
  ) {
    const filter = { recipient_id: userId };

    const [list, unreadCount] = await Promise.all([
      this.notificationRepository.paginate({
        filter,
        options: { sort: { createdAt: -1 } },
        page,
        limit,
      }),
      this.notificationRepository.countDocuments({
        filter: { ...filter, is_read: false },
      }),
    ]);

    return {
      docs: list.docs,
      pages: list.pages,
      page: list.currentPage,
      limit: list.limit,
      unreadCount,
    };
  }

  async getOne(userId: mongoose.Types.ObjectId, id: mongoose.Types.ObjectId) {
    const notification = await this.notificationRepository.findOne({
      filter: { _id: id, recipient_id: userId },
    });
    if (!notification) throw new NotFoundException("notification not found");
    return notification;
  }
 async markAsRead(userId: mongoose.Types.ObjectId, id: mongoose.Types.ObjectId) {
    const notification = await this.notificationRepository.findOneUpdate({
      filter: { _id: id, recipient_id: userId },
      update: { is_read: true },
    });
    if (!notification) throw new NotFoundException("notification not found");
    return notification;
  }
  async markAllAsRead(userId: mongoose.Types.ObjectId) {
    return await this.notificationRepository.updateMany({
      filter: { recipient_id: userId, is_read: false },
      update: { is_read: true },
    });
  }
  async delete(userId: mongoose.Types.ObjectId, id: mongoose.Types.ObjectId) {
    const result = await this.notificationRepository.deleteOne({
      filter: { _id: id, recipient_id: userId },
    });
    if (!result.deletedCount) {
      throw new NotFoundException("notification not found");
    }
    return result;
  }
  async deleteAll(userId: mongoose.Types.ObjectId) {
    return await this.notificationRepository.deleteMany({
      filter: { recipient_id: userId },
    });
  }
}
export const notificationService = new NotificationService();
