import { DatabaseRepository } from "./base.repository.js";
import { IChat } from "../interface/chat.interface.js";
import { ChatModel } from "../../DB/model/chat.model.js";

export class ChatRepository extends DatabaseRepository<IChat> {
  constructor() {
    super(ChatModel);
  }
}
