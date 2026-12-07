"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMessage = void 0;
const zod_1 = require("zod");
const validation_js_1 = require("../../common/utilis/validation.js");
const sendMessage = (lang) => {
    return zod_1.z.strictObject({
        sendTo: validation_js_1.generalValidationFields.id(lang),
        content: zod_1.z.string().min(2)
    });
};
exports.sendMessage = sendMessage;
