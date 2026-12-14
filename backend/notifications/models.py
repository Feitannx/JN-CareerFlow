
from django.conf import settings
from django.db import models


class Notification(models.Model):

    class NotificationType(models.TextChoices):
        INTERVIEW_REMINDER = "interview_reminder", "Interview Reminder"
        APPLICATION_FOLLOW_UP = "application_follow_up", "Application Follow-up"
        APPLICATION_UPDATE = "application_update", "Application Update"
        INTERVIEW_UPDATE = "interview_update", "Interview Update"
        SYSTEM = "system", "System Notification"

    # Notification owner
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )

    # Notification information
    title = models.CharField(max_length=150)
    message = models.TextField()

    notification_type = models.CharField(
        max_length=30,
        choices=NotificationType.choices,
        default=NotificationType.SYSTEM,
    )

    # Related job application
    related_application = models.ForeignKey(
        "applications.JobApplication",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications",
    )

    # Related interview
    related_interview = models.ForeignKey(
        "job_interviews.Interview",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="notifications",
    )

    # Read status
    is_read = models.BooleanField(default=False)

    # Record timestamp
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} - {self.user.email}"
