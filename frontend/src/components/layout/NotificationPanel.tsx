import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bell,
  BriefcaseBusiness,
  Check,
  CheckCheck,
  Clock,
  FileText,
  LoaderCircle,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import {
  deleteNotification,
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type Notification,
} from "../../services/notificationService";

import "../../styles/NotificationPanel.css";

interface NotificationPanelProps {
  onClose: () => void;
  onUnreadCountChange: (count: number) => void;
  onRefreshUnreadCount: () => Promise<void>;
}

function NotificationPanel({
  onClose,
  onUnreadCountChange,
  onRefreshUnreadCount,
}: NotificationPanelProps) {
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement>(null);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read,
  ).length;

  const loadNotifications = useCallback(async () => {
    setError("");

    try {
      const response = await getNotifications();
      setNotifications(response.results);
    } catch (err) {
      console.error("Failed to load notifications:", err);
      setError("Unable to load your notifications.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch notifications after the component mounts.
  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        const response = await getNotifications();

        if (isMounted) {
          setNotifications(response.results);
          setError("");
        }
      } catch (err) {
        console.error("Failed to load notifications:", err);

        if (isMounted) {
          setError("Unable to load your notifications.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      isMounted = false;
    };
  }, []);

  // Keep the navbar badge synchronized with the notifications displayed.
  useEffect(() => {
    onUnreadCountChange(unreadCount);
  }, [unreadCount, onUnreadCountChange]);

  // Close the panel when the user clicks outside it.
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target;

      if (!(target instanceof Node)) {
        return;
      }

      if (panelRef.current?.contains(target)) {
        return;
      }

      const notificationWrapper = document.querySelector(
        ".navbar-notification-wrapper",
      );

      if (notificationWrapper?.contains(target)) {
        return;
      }

      onClose();
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [onClose]);

  const formatNotificationDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();

    const difference = now.getTime() - date.getTime();
    const minutes = Math.floor(difference / 60000);
    const hours = Math.floor(difference / 3600000);
    const days = Math.floor(difference / 86400000);

    if (minutes < 1) {
      return "Just now";
    }

    if (minutes < 60) {
      return `${minutes}m ago`;
    }

    if (hours < 24) {
      return `${hours}h ago`;
    }

    if (days < 7) {
      return `${days}d ago`;
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  };

  const getNotificationIcon = (type: Notification["notification_type"]) => {
    switch (type) {
      case "interview_reminder":
      case "interview_update":
        return <Video size={18} />;

      case "application_follow_up":
        return <Clock size={18} />;

      case "application_update":
        return <BriefcaseBusiness size={18} />;

      default:
        return <Bell size={18} />;
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    if (processingId !== null) {
      return;
    }

    try {
      if (!notification.is_read) {
        setProcessingId(notification.id);

        await markNotificationAsRead(notification.id);

        setNotifications((previous) =>
          previous.map((item) =>
            item.id === notification.id ? { ...item, is_read: true } : item,
          ),
        );

        await onRefreshUnreadCount();
      }

      onClose();

      if (notification.related_interview) {
        navigate("/interviews");
      } else if (notification.related_application) {
        navigate("/applications");
      }
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
      setError("Unable to update this notification.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (isMarkingAll || unreadCount === 0) {
      return;
    }

    setIsMarkingAll(true);
    setError("");

    try {
      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          is_read: true,
        })),
      );

      onUnreadCountChange(0);
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
      setError("Unable to mark all notifications as read.");
    } finally {
      setIsMarkingAll(false);
    }
  };

  const handleDeleteNotification = async (
    event: React.MouseEvent<HTMLButtonElement>,
    notification: Notification,
  ) => {
    event.stopPropagation();

    if (processingId !== null) {
      return;
    }

    setProcessingId(notification.id);
    setError("");

    try {
      await deleteNotification(notification.id);

      setNotifications((previous) =>
        previous.filter((item) => item.id !== notification.id),
      );

      if (!notification.is_read) {
        await onRefreshUnreadCount();
      }
    } catch (err) {
      console.error("Failed to delete notification:", err);
      setError("Unable to delete this notification.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleRetry = () => {
    setIsLoading(true);
    void loadNotifications();
  };

  return (
    <div
      className="notification-panel"
      ref={panelRef}
      role="dialog"
      aria-label="Notifications"
    >
      <div className="notification-panel-header">
        <div>
          <div className="notification-panel-title">
            <h2>Notifications</h2>

            {unreadCount > 0 && (
              <span className="notification-panel-count">{unreadCount}</span>
            )}
          </div>

          <p>Stay updated on your career journey.</p>
        </div>

        <button
          type="button"
          className="notification-close-button"
          onClick={onClose}
          aria-label="Close notifications"
        >
          <X size={19} />
        </button>
      </div>

      <div className="notification-panel-actions">
        <span>
          {unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}
        </span>

        <button
          type="button"
          onClick={handleMarkAllAsRead}
          disabled={unreadCount === 0 || isMarkingAll}
        >
          {isMarkingAll ? (
            <LoaderCircle size={14} className="notification-spinner" />
          ) : (
            <CheckCheck size={14} />
          )}
          Mark all as read
        </button>
      </div>

      {error && (
        <div className="notification-error">
          <span>{error}</span>

          <button type="button" onClick={handleRetry}>
            Try again
          </button>
        </div>
      )}

      <div className="notification-list">
        {isLoading ? (
          <div className="notification-loading">
            <LoaderCircle size={25} className="notification-spinner" />
            <p>Loading notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="notification-empty">
            <div className="notification-empty-icon">
              <Bell size={25} />
            </div>

            <h3>No notifications yet</h3>

            <p>
              We'll let you know when there's something new about your
              applications and interviews.
            </p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              className={`notification-item ${
                notification.is_read ? "read" : "unread"
              }`}
            >
              <button
                type="button"
                className="notification-item-content"
                onClick={() => void handleNotificationClick(notification)}
                disabled={processingId !== null}
              >
                <div className="notification-item-icon">
                  {getNotificationIcon(notification.notification_type)}
                </div>

                <div className="notification-item-details">
                  <div className="notification-item-heading">
                    <h3>{notification.title}</h3>

                    {!notification.is_read && (
                      <span className="notification-unread-dot" />
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <span className="notification-item-time">
                    <Clock size={12} />
                    {formatNotificationDate(notification.created_at)}
                  </span>
                </div>

                {processingId === notification.id && (
                  <LoaderCircle size={17} className="notification-spinner" />
                )}
              </button>

              <div className="notification-item-actions">
                {!notification.is_read && (
                  <button
                    type="button"
                    title="Mark as read"
                    aria-label="Mark notification as read"
                    disabled={processingId !== null}
                    onClick={() => void handleNotificationClick(notification)}
                  >
                    <Check size={15} />
                  </button>
                )}

                <button
                  type="button"
                  title="Delete notification"
                  aria-label="Delete notification"
                  disabled={processingId !== null}
                  onClick={(event) =>
                    void handleDeleteNotification(event, notification)
                  }
                >
                  {processingId === notification.id ? (
                    <LoaderCircle size={15} className="notification-spinner" />
                  ) : (
                    <Trash2 size={15} />
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="notification-panel-footer">
        <Link
          to="/applications"
          onClick={onClose}
          className="notification-view-all"
        >
          <FileText size={15} />
          View my applications
        </Link>
      </div>
    </div>
  );
}

export default NotificationPanel;
