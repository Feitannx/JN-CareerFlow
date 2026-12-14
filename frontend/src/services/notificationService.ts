import api from "./api";

export interface Notification {
  id: number;
  title: string;
  message: string;
  notification_type:
    | "interview_reminder"
    | "application_follow_up"
    | "application_update"
    | "interview_update"
    | "system";
  related_application: number | null;
  related_interview: number | null;
  is_read: boolean;
  created_at: string;
}

interface PaginatedNotificationResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Notification[];
}

interface UnreadCountResponse {
  unread_count: number;
}

interface MarkAllReadResponse {
  message: string;
  updated_count: number;
}

export const getNotifications =
  async (): Promise<PaginatedNotificationResponse> => {
    const response =
      await api.get<PaginatedNotificationResponse>("/notifications/");

    return response.data;
  };

export const getUnreadNotificationCount = async (): Promise<number> => {
  const response = await api.get<UnreadCountResponse>(
    "/notifications/unread-count/",
  );

  return response.data.unread_count;
};

export const markNotificationAsRead = async (
  notificationId: number,
): Promise<Notification> => {
  const response = await api.patch<Notification>(
    `/notifications/${notificationId}/mark-read/`,
  );

  return response.data;
};

export const markAllNotificationsAsRead =
  async (): Promise<MarkAllReadResponse> => {
    const response = await api.patch<MarkAllReadResponse>(
      "/notifications/mark-all-read/",
    );

    return response.data;
  };

export const deleteNotification = async (
  notificationId: number,
): Promise<void> => {
  await api.delete(`/notifications/${notificationId}/`);
};
