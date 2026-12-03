
from django.conf import settings
from django.db import models


class Interview(models.Model):

    class InterviewType(models.TextChoices):
        HR = "hr", "HR Interview"
        TECHNICAL = "technical", "Technical Interview"
        INITIAL = "initial", "Initial Interview"
        FINAL = "final", "Final Interview"
        BEHAVIORAL = "behavioral", "Behavioral Interview"
        OTHER = "other", "Other"

    class Status(models.TextChoices):
        SCHEDULED = "scheduled", "Scheduled"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    # Interview owner
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="interviews"
    )

    # Related job application
    job_application = models.ForeignKey(
        "applications.JobApplication",
        on_delete=models.CASCADE,
        related_name="interviews"
    )

    # Interview information
    interview_type = models.CharField(
        max_length=20,
        choices=InterviewType.choices,
        default=InterviewType.OTHER
    )
    scheduled_date = models.DateField()
    scheduled_time = models.TimeField(null=True, blank=True)
    location = models.CharField(max_length=255, blank=True)
    meeting_link = models.URLField(max_length=500, blank=True)
    interviewer = models.CharField(max_length=150, blank=True)
    notes = models.TextField(blank=True)

    # Interview status
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.SCHEDULED
    )

    # Record timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["scheduled_date", "scheduled_time"]

    def __str__(self):
        return (
            f"{self.interview_type} - "
            f"{self.job_application.job_title}"
        )
