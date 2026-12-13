
from django.conf import settings
from django.db import models


class Note(models.Model):

    CATEGORY_CHOICES = [
        ("General", "General"),
        ("Interview Prep", "Interview Prep"),
        ("Research", "Research"),
        ("Follow-up", "Follow-up"),
        ("Reminder", "Reminder"),
    ]

    # Note owner
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notes",
    )

    # Related job application
    job_application = models.ForeignKey(
        "applications.JobApplication",
        on_delete=models.CASCADE,
        related_name="notes",
    )

    # Note information
    title = models.CharField(max_length=150)
    content = models.TextField()

    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES,
        default="General",
    )

    pinned = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self):
        return f"{self.title} - {self.job_application.job_title}"
