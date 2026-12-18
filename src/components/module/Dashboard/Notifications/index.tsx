"use client";

import { useState } from "react";
import {
  useGetMyNotificationsQuery,
  useMarkNotificationsReadMutation,
  useDeleteNotificationMutation,
} from "@/redux/api/notificationApi";
import { AppNotification } from "@/types";
import { toList } from "@/utils/apiList";
import { getApiErrorMessage } from "@/utils/apiError";
import { QueryError, QueryLoading } from "@/components/shared/QueryState";
import { toast } from "sonner";
import NotificationsHeader from "./NotificationsHeader";
import NotificationCategoryTabs from "./NotificationCategoryTabs";
import NotificationCardList from "./NotificationCardList";
import { NotificationItem, toNotificationItem } from "./types";

const VIEW_ONLY = "Changed on this screen only; the API has no endpoint for this.";

export default function DashboardNotificationsModule() {
  const { data, isLoading, isError, error, refetch } = useGetMyNotificationsQuery({});
  const [markReadApi] = useMarkNotificationsReadMutation();
  const [deleteNotificationApi] = useDeleteNotificationMutation();

  const [activeTab, setActiveTab] = useState<string>("all");
  // View-only choices for actions the API does not support (toggle read, clear all).
  const [readOverrides, setReadOverrides] = useState<Record<string, boolean>>({});
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);

  if (isLoading) return <QueryLoading label="Loading notifications..." />;
  if (isError) {
    return <QueryError title="Could not load your notifications" error={error} onRetry={refetch} />;
  }

  const notifications: NotificationItem[] = toList<AppNotification>(data?.data)
    .map(toNotificationItem)
    .filter((n) => !hiddenIds.includes(n.id))
    .map((n) => (n.id in readOverrides ? { ...n, read: readOverrides[n.id] } : n));

  const filteredNotifications = notifications.filter(
    (n) => activeTab === "all" || n.category === activeTab
  );

  const handleMarkAllRead = async () => {
    try {
      await markReadApi().unwrap();
      setReadOverrides({});
      toast.success("All notifications marked as read.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not mark notifications as read."));
    }
  };

  const handleClearAll = () => {
    setHiddenIds((prev) => [...prev, ...notifications.map((n) => n.id)]);
    toast.info(`Inbox cleared. ${VIEW_ONLY}`);
  };

  const handleToggleRead = (id: string) => {
    const current = notifications.find((n) => n.id === id);
    if (!current) return;
    setReadOverrides((prev) => ({ ...prev, [id]: !current.read }));
    toast.info(VIEW_ONLY);
  };

  const handleDeleteNotification = async (id: string) => {
    try {
      await deleteNotificationApi(id).unwrap();
      toast.success("Notification removed.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not remove the notification."));
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full pb-10">
      {/* 1. Header */}
      <NotificationsHeader onMarkAllRead={handleMarkAllRead} onClearAll={handleClearAll} />

      {/* 2. Filter Tabs */}
      <NotificationCategoryTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {/* 3. Notifications List (shows its own empty state) */}
      <NotificationCardList
        notifications={filteredNotifications}
        onToggleRead={handleToggleRead}
        onDelete={handleDeleteNotification}
      />
    </div>
  );
}
