"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authentication_middleware_js_1 = require("../../middleware/authentication.middleware.js");
const response_middleware_js_1 = require("../../middleware/response.middleware.js");
const chat_service_js_1 = require("./chat.service.js");
const multer_middleware_js_1 = require("../../middleware/multer.middleware.js");
const local_multer_js_1 = require("../../common/utilis/multer/local.multer.js");
const router = (0, express_1.Router)();
router.get("/", (0, authentication_middleware_js_1.authentication)(), (0, response_middleware_js_1.responseFormatter)(async (req, res, next) => {
    const result = await chat_service_js_1.chatService.getOvoChat(req.query, req.user);
    return { data: result };
}));
router.get("/group", (0, authentication_middleware_js_1.authentication)(), (0, response_middleware_js_1.responseFormatter)(async (req, res, next) => {
    const result = await chat_service_js_1.chatService.getOVMChat(req.query, req.user);
    console.log(result);
    return { data: result };
}));
router.post("/group", (0, authentication_middleware_js_1.authentication)(), (0, multer_middleware_js_1.uploadMiddleware)({
    multerMiddleware: (0, local_multer_js_1.localFileUpload)({}).single("attachment"),
    validation: local_multer_js_1.FileValidation.image,
    customPath: "chat",
    isRequired: false,
}), (0, response_middleware_js_1.responseFormatter)(async (req, res, next) => {
    const result = await chat_service_js_1.chatService.createChatGroup(req.user, req.body, req.file);
    return { status: 201, data: result };
}));
exports.default = router;
