
from .models import Notification


def create_notification(
    user,
    title,
    message,
    notification_type=Notification.NotificationType.SYSTEM,
    related_application=None,
    related_interview=None,
):
    """
    Create a notification for a specific user.
    """

    return Notification.objects.create(
        user=user,
        title=title,
        message=message,
        notification_type=notification_type,
        related_application=related_application,
        related_interview=related_interview,
    )
