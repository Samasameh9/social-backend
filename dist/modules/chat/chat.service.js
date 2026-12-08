"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatService = exports.ChatService = void 0;
const realtime_service_1 = require("./../../common/service/realtime.service");
const chat_enum_js_1 = require("../../common/enum/chat.enum.js");
const domain_exception_js_1 = require("../../common/exception/domain.exception.js");
const user_repository_js_1 = require("../../common/repository/user.repository.js");
const cashe_service_js_1 = require("../../common/service/cashe.service.js");
const cloud_service_js_1 = require("../../common/service/cloud.service.js");
const chat_repository_1 = require("./../../common/repository/chat.repository");
const chatMessage_repository_js_1 = require("../../common/repository/chatMessage.repository.js");
class ChatService {
    chatRepository;
    userRepository;
    chatMessageRepository;
    cachService;
    cloudService;
    realTimeService;
    constructor() {
        this.chatRepository = new chat_repository_1.ChatRepository();
        this.chatMessageRepository = new chatMessage_repository_js_1.ChatMessageRepository();
        this.cachService = cashe_service_js_1.cachService;
        this.userRepository = new user_repository_js_1.UserRepository();
        this.cloudService = cloud_service_js_1.cloudService;
        this.realTimeService = realtime_service_1.realTimeService;
    }
    async sendMessage({ content, sendTo }, user) {
        const friend = await this.userRepository.findOne({
            filter: {
                _id: sendTo,
                followers: { $elemMatch: { $eq: user._id } },
                following: { $elemMatch: { $eq: user._id } },
            },
        });
        if (!friend) {
            throw new domain_exception_js_1.NotFoundException("invalid friend");
        }
        const myId = user._id.toString();
        const connected = [
            ...(friend.followers ?? []),
            ...(friend.following ?? []),
        ].some((id) => id.toString() === myId);
        if (!connected) {
            throw new domain_exception_js_1.NotFoundException("invalid friend");
        }
        let chat = await this.chatRepository.findOne({
            filter: {
                participants: { $all: [friend._id, user._id] },
                type: chat_enum_js_1.ChatTypeEnum.INDIVIDUAL,
            },
        });
        if (!chat) {
            chat = await this.chatRepository.createOne({
                data: {
                    participants: [friend._id, user._id],
                    type: chat_enum_js_1.ChatTypeEnum.INDIVIDUAL,
                    createdBy: user._id,
                },
            });
        }
        const message = await this.chatMessageRepository.createOne({
            data: {
                createdBy: user._id,
                content,
                chatId: chat._id,
            },
        });
        return message.toJSON();
    }
    async sendGroupMessage({ content, groupId }, user) {
        const chat = await this.chatRepository.findOne({
            filter: {
                _id: groupId,
                participants: { $elemMatch: { $eq: user._id } },
                type: chat_enum_js_1.ChatTypeEnum.GROUP,
            },
        });
        if (!chat) {
            throw new domain_exception_js_1.ForbiddenRequestException("invalid chat group");
        }
        const message = await this.chatMessageRepository.createOne({
            data: {
                createdBy: user._id,
                content,
                chatId: chat._id,
            },
        });
        return message.toJSON();
    }
    async getOvoChat({ friendId, page, limit }, user) {
        let chat = await this.chatRepository.findOne({
            filter: {
                participants: { $all: [friendId, user._id] },
                type: chat_enum_js_1.ChatTypeEnum.INDIVIDUAL,
            },
        });
        if (!chat) {
            throw new domain_exception_js_1.NotFoundException("invalid chat");
        }
        return await this.chatMessageRepository.paginate({
            filter: {
                isDeleted: false,
                chatId: chat._id,
            },
            options: {
                populate: [
                    {
                        path: "createdBy",
                    },
                ],
                sort: {
                    createdAt: -1,
                },
            },
            page,
            limit,
        });
    }
    async getOVMChat({ groupId, page, limit }, user) {
        let chat = await this.chatRepository.findOne({
            filter: {
                _id: groupId,
                participants: { $elemMatch: { $eq: user._id } },
                type: chat_enum_js_1.ChatTypeEnum.GROUP,
            },
        });
        if (!chat) {
            throw new domain_exception_js_1.NotFoundException("invalid chat");
        }
        return await this.chatMessageRepository.paginate({
            filter: {
                chatId: chat._id,
            },
            options: {
                populate: [
                    {
                        path: "createdBy",
                    },
                ],
                sort: {
                    createdAt: -1,
                },
            },
            page,
            limit,
        });
    }
    async createChatGroup(user, { participants, groupName }, file) {
        if ((await this.userRepository.find({
            filter: {
                _id: { $in: participants },
                followers: { $elemMatch: { $eq: user._id } },
                following: { $elemMatch: { $eq: user._id } },
            },
        })).length != participants.length) {
            throw new domain_exception_js_1.NotFoundException("invalid participants");
        }
        const chatGroup = await this.chatRepository.createOne({
            data: {
                participants: [...participants, user._id],
                groupImage: file
                    ? await this.cloudService.uploadAsset({ file })
                    : undefined,
                groupName,
                createdBy: user._id,
                type: chat_enum_js_1.ChatTypeEnum.GROUP,
            },
        });
        return chatGroup.toJSON();
    }
    async join_room(groupId, user) {
        const chat = await this.chatRepository.findOne({
            filter: {
                participants: { $elemMatch: { $eq: user._id } },
                _id: groupId,
            },
        });
        if (!chat) {
            throw new domain_exception_js_1.ForbiddenRequestException("You are not allowed!");
        }
        return chat.toJSON();
    }
    async online(user) {
        const sockets = await this.realTimeService.getSockets({ userId: user._id });
        if (!sockets?.length)
            return false;
        const updated = await this.userRepository.findOneUpdate({
            filter: { _id: user._id },
            update: { $set: { isOnline: true }, $unset: { lastSeen: null } },
        });
        return !!updated;
    }
    async offline(user, socketId) {
        await this.realTimeService.removeSocket({
            userId: user._id,
            socket: socketId,
        });
        const sockets = await this.realTimeService.getSockets({
            userId: user._id,
        });
        if (sockets?.length)
            return false;
        const updated = await this.userRepository.findOneUpdate({
            filter: { _id: user._id, isOnline: true },
            update: {
                $set: {
                    isOnline: false,
                    lastSeen: new Date(),
                },
            },
        });
        return !!updated;
    }
    async user_typing({ sendTo, isTyping }, socket) {
        const receiverIds = await this.realTimeService.getSockets({
            userId: sendTo,
        });
        if (receiverIds?.length) {
            socket.to(receiverIds).emit("typing", {
                from: String(socket.data.user._id),
                isTyping: !!isTyping,
            });
        }
    }
}
exports.ChatService = ChatService;
exports.chatService = new ChatService();
