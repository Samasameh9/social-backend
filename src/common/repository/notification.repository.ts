import { DatabaseRepository } from "./base.repository.js";
import { INotification } from "../interface/notification.interface.js";
import { NotificationModel } from "../../DB/model/notification.model.js";

export class NotificationRepository extends DatabaseRepository<INotification> {
  constructor() {
    super(NotificationModel);
  }
}
