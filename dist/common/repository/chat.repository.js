"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatRepository = void 0;
const base_repository_js_1 = require("./base.repository.js");
const chat_model_js_1 = require("../../DB/model/chat.model.js");
class ChatRepository extends base_repository_js_1.DatabaseRepository {
    constructor() {
        super(chat_model_js_1.ChatModel);
    }
}
exports.ChatRepository = ChatRepository;
