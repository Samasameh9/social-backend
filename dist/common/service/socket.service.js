"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = exports.NotificationService = void 0;
const notification_repository_1 = require("./../../common/repository/notification.repository");
const firebase_admin_1 = require("firebase-admin");
const messaging_1 = require("firebase-admin/messaging");
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const cashe_service_js_1 = require("../../common/service/cashe.service.js");
const notifaction_enum_js_1 = require("../../common/enum/notifaction.enum.js");
const domain_exception_js_1 = require("../../common/exception/domain.exception.js");
class NotificationService {
    client;
    cachService;
    notificationRepository;
    constructor() {
        this.cachService = cashe_service_js_1.cachService;
        this.notificationRepository = new notification_repository_1.NotificationRepository(),
            (this.client = (0, firebase_admin_1.initializeApp)({
                credential: (0, firebase_admin_1.cert)(JSON.parse((0, node_fs_1.readFileSync)((0, node_path_1.resolve)("./src/config/socialapp00-firebase-adminsdk-fbsvc-35387d08dc.json")))),
            }));
    }
    Key({ userId }) {
        return `user:FCM:${userId.toString()}`;
    }
    async addFCM({ userId, FCM }) {
        return await this.cachService.addFCM({
            key: this.Key({ userId }),
            value: FCM,
        });
    }
    async removeFCM({ userId, FCM }) {
        return await this.cachService.removeFCM({
            key: this.Key({ userId }),
            value: FCM,
        });
    }
    async getFCMs({ userId }) {
        return await this.cachService.getFCMs({ key: this.Key({ userId }) });
    }
    async hasFCMs({ userId }) {
        return await this.cachService.hasFCMs({ key: this.Key({ userId }) });
    }
    async sendNotification({ token, notification, }) {
        return await (0, messaging_1.getMessaging)(this.client).send({
            token,
            notification,
        });
    }
    async sendNotifications({ tokens, notification, }) {
        return await Promise.allSettled(tokens.map((token) => this.sendNotification({ token, notification })));
    }
    async create({ sender_id, recipient_id, type = notifaction_enum_js_1.NotificationTypeEnum.MESSAGE, comment_id }) {
        if (sender_id.equals(recipient_id))
            return null;
        return await this.notificationRepository.createOne({
            data: { sender_id, recipient_id, type, comment_id },
        });
    }
    async getAll(userId, { page = 1, limit = 10 }) {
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
    async getOne(userId, id) {
        const notification = await this.notificationRepository.findOne({
            filter: { _id: id, recipient_id: userId },
        });
        if (!notification)
            throw new domain_exception_js_1.NotFoundException("notification not found");
        return notification;
    }
    async markAsRead(userId, id) {
        const notification = await this.notificationRepository.findOneUpdate({
            filter: { _id: id, recipient_id: userId },
            update: { is_read: true },
        });
        if (!notification)
            throw new domain_exception_js_1.NotFoundException("notification not found");
        return notification;
    }
    async markAllAsRead(userId) {
        return await this.notificationRepository.updateMany({
            filter: { recipient_id: userId, is_read: false },
            update: { is_read: true },
        });
    }
    async delete(userId, id) {
        const result = await this.notificationRepository.deleteOne({
            filter: { _id: id, recipient_id: userId },
        });
        if (!result.deletedCount) {
            throw new domain_exception_js_1.NotFoundException("notification not found");
        }
        return result;
    }
    async deleteAll(userId) {
        return await this.notificationRepository.deleteMany({
            filter: { recipient_id: userId },
        });
    }
}
exports.NotificationService = NotificationService;
exports.notificationService = new NotificationService();
