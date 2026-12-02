"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationRepository = void 0;
const base_repository_js_1 = require("./base.repository.js");
const notification_model_js_1 = require("../../DB/model/notification.model.js");
class NotificationRepository extends base_repository_js_1.DatabaseRepository {
    constructor() {
        super(notification_model_js_1.NotificationModel);
    }
}
exports.NotificationRepository = NotificationRepository;
