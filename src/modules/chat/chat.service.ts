import {
  RealTimeService,
  realTimeService,
} from "./../../common/service/realtime.service";
import { Socket } from "socket.io";
import { ChatTypeEnum } from "../../common/enum/chat.enum.js";
import {
  ForbiddenRequestException,
  NotFoundException,
} from "../../common/exception/domain.exception.js";
import { IChat, IChatMessage } from "../../common/interface/chat.interface.js";
import { IPaginate } from "../../common/interface/paginate.interface.js";
import { UserRepository } from "../../common/repository/user.repository.js";
import {
  cachService,
  CachService,
} from "../../common/service/cashe.service.js";
import {
  cloudService,
  CloudService,
} from "../../common/service/cloud.service.js";
import { IFile } from "../../common/types/multer.type.js";
import { HUser } from "../../DB/model/user.model.js";
import { ListDto } from "../post/dto/post.dto.js";
import { ChatRepository } from "./../../common/repository/chat.repository";
import { ChatMessageRepository } from "../../common/repository/chatMessage.repository.js";
import { IAuthSocket } from "../../common/interface/auth.interface.js";
export class ChatService {
  private chatRepository: ChatRepository;
  private readonly userRepository: UserRepository;
  private readonly chatMessageRepository: ChatMessageRepository;
  private readonly cachService: CachService;
  private readonly cloudService: CloudService;
  private readonly realTimeService: RealTimeService;
  constructor() {
    this.chatRepository = new ChatRepository();
    this.chatMessageRepository = new ChatMessageRepository();
    this.cachService = cachService;
    this.userRepository = new UserRepository();
    this.cloudService = cloudService;
    this.realTimeService = realTimeService;
  }
  async sendMessage(
    { content, sendTo }: { content: string; sendTo: string },
    user: HUser,
  ): Promise<IChatMessage> {
    const friend = await this.userRepository.findOne({
      filter: {
        _id: sendTo,
        followers: { $elemMatch: { $eq: user._id } },
        following: { $elemMatch: { $eq: user._id } },
      },
    });

    if (!friend) {
      throw new NotFoundException("invalid friend");
    }

    const myId = user._id.toString();
    const connected = [
      ...(friend.followers ?? []),
      ...(friend.following ?? []),
    ].some((id) => id.toString() === myId);

    if (!connected) {
      throw new NotFoundException("invalid friend");
    }
    let chat = await this.chatRepository.findOne({
      filter: {
        participants: { $all: [friend._id, user._id] },
        type: ChatTypeEnum.INDIVIDUAL,
      },
    });
    if (!chat) {
      chat = await this.chatRepository.createOne({
        data: {
          participants: [friend._id, user._id],
          type: ChatTypeEnum.INDIVIDUAL,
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
  async sendGroupMessage(
    { content, groupId }: { content: string; groupId: string },
    user: HUser,
  ): Promise<IChatMessage> {
    const chat = await this.chatRepository.findOne({
      filter: {
        _id: groupId,
        participants: { $elemMatch: { $eq: user._id } },
        type: ChatTypeEnum.GROUP,
      },
    });
    if (!chat) {
      throw new ForbiddenRequestException("invalid chat group");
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
  async getOvoChat(
    { friendId, page, limit }: { friendId: string } & ListDto["query"],
    user: HUser,
  ): Promise<IPaginate<IChatMessage>> {
    let chat = await this.chatRepository.findOne({
      filter: {
        participants: { $all: [friendId, user._id] },
        type: ChatTypeEnum.INDIVIDUAL,
      },
    });
    if (!chat) {
      throw new NotFoundException("invalid chat");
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
  async getOVMChat(
    { groupId, page, limit }: { groupId: string } & ListDto["query"],
    user: HUser,
  ): Promise<IPaginate<IChatMessage>> {
    let chat = await this.chatRepository.findOne({
      filter: {
        _id: groupId,
        participants: { $elemMatch: { $eq: user._id } },
        type: ChatTypeEnum.GROUP,
      },
    });
    if (!chat) {
      throw new NotFoundException("invalid chat");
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
  async createChatGroup(
    user: HUser,
    { participants, groupName }: { participants: string[]; groupName: string },
    file?: IFile,
  ): Promise<IChat> {
    if (
      (
        await this.userRepository.find({
          filter: {
            _id: { $in: participants },
            followers: { $elemMatch: { $eq: user._id } },
            following: { $elemMatch: { $eq: user._id } },
          },
        })
      ).length != participants.length
    ) {
      throw new NotFoundException("invalid participants");
    }

    const chatGroup = await this.chatRepository.createOne({
      data: {
        participants: [...participants, user._id],
        groupImage: file
          ? await this.cloudService.uploadAsset({ file })
          : undefined,
        groupName,
        createdBy: user._id,
        type: ChatTypeEnum.GROUP,
      },
    });
    return chatGroup.toJSON();
  }
  async join_room(groupId: string, user: HUser): Promise<IChat> {
    const chat = await this.chatRepository.findOne({
      filter: {
        participants: { $elemMatch: { $eq: user._id } },
        _id: groupId,
      },
    });
    if (!chat) {
      throw new ForbiddenRequestException("You are not allowed!");
    }

    return chat.toJSON();
  }

  async online(user: HUser): Promise<boolean> {
    const sockets = await this.realTimeService.getSockets({ userId: user._id });
    if (!sockets?.length) return false;
    const updated = await this.userRepository.findOneUpdate({
      filter: { _id: user._id },
      update: { $set: { isOnline: true }, $unset: { lastSeen: null } },
    });
    return !!updated;
  }

  async offline(user: HUser, socketId: string): Promise<boolean> {
    await this.realTimeService.removeSocket({
      userId: user._id,
      socket: socketId,
    });

    const sockets = await this.realTimeService.getSockets({
      userId: user._id,
    });

    if (sockets?.length) return false;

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
  async user_typing(
    { sendTo, isTyping }: { sendTo: string; isTyping: boolean },
    socket: IAuthSocket,
  ) {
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

export const chatService = new ChatService();
