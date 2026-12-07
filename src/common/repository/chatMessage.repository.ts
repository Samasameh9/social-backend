import { DatabaseRepository } from "./base.repository.js";
import { IChatMessage } from "../interface/chat.interface.js";
import { ChatMessageModel } from "../../DB/model/chatMessage.model.js";

export class ChatMessageRepository extends DatabaseRepository<IChatMessage> {
  constructor() {
    super(ChatMessageModel);
  }
}
