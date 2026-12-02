"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const notification_service_js_1 = require("./notification.service.js");
const authentication_middleware_js_1 = require("../../middleware/authentication.middleware.js");
const response_middleware_js_1 = require("../../middleware/response.middleware.js");
const router = (0, express_1.Router)({ caseSensitive: true, strict: true });
router.post("/send-notification", async (req, res, next) => {
    const token = req.body.token;
    await notification_service_js_1.notificationService.sendNotification({
        token,
        notification: { title: "hello", body: "lorem" },
    });
    return res.status(200).json({ message: "done" });
});
router.get("/", (0, authentication_middleware_js_1.authentication)(), (0, response_middleware_js_1.responseFormatter)(async (req, res, next) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const data = await notification_service_js_1.notificationService.getAll(req.user._id, { page, limit });
    return { status: 200, data };
}));
router.patch("/read-all", (0, authentication_middleware_js_1.authentication)(), (0, response_middleware_js_1.responseFormatter)(async (req, res, next) => {
    const data = await notification_service_js_1.notificationService.markAllAsRead(req.user._id);
    return { status: 200, data };
}));
router.get("/:notificationId", (0, authentication_middleware_js_1.authentication)(), (0, response_middleware_js_1.responseFormatter)(async (req, res, next) => {
    const data = await notification_service_js_1.notificationService.getOne(req.user._id, req.params.notificationId);
    return { status: 200, data };
}));
router.patch("/:notificationId/read", (0, authentication_middleware_js_1.authentication)(), (0, response_middleware_js_1.responseFormatter)(async (req, res, next) => {
    const data = await notification_service_js_1.notificationService.markAsRead(req.user._id, req.params.notificationId);
    return { status: 200, data };
}));
router.delete("/:notificationId", (0, authentication_middleware_js_1.authentication)(), (0, response_middleware_js_1.responseFormatter)(async (req, res, next) => {
    const data = await notification_service_js_1.notificationService.delete(req.user._id, req.params.notificationId);
    return { status: 200, data };
}));
exports.default = router;
