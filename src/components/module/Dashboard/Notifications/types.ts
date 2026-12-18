import { AppNotification } from "@/types";
import { formatDistanceToNow } from "@/utils/dateUtils";

/** One card in the notification list, built from server data. */
export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  category?: AppNotification["category"];
  read: boolean;
}

export const toNotificationItem = (n: AppNotification): NotificationItem => ({
  id: n.id,
  title: n.title,
  message: n.body || n.message || "",
  time: n.time || (n.createdAt ? formatDistanceToNow(n.createdAt) : ""),
  category: n.category,
  read: n.read,
});
