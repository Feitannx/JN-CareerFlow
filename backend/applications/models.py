
from django.conf import settings
from django.db import models


class JobApplication(models.Model):

    class Status(models.TextChoices):
        WISHLIST = "wishlist", "Wishlist"
        APPLIED = "applied", "Applied"
        ASSESSMENT = "assessment", "Assessment"
        INTERVIEW = "interview", "Interview"
        OFFER = "offer", "Offer"
        REJECTED = "rejected", "Rejected"
        WITHDRAWN = "withdrawn", "Withdrawn"

    class WorkType(models.TextChoices):
        NOT_SPECIFIED = "not_specified", "Not specified"
        REMOTE = "remote", "Remote / WFH"
        HYBRID = "hybrid", "Hybrid"
        ONSITE = "onsite", "Onsite"

    # Application owner
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="applications"
    )

    # Job information
    job_title = models.CharField(max_length=150)
    company_name = models.CharField(max_length=150)
    location = models.CharField(max_length=150, blank=True)
    job_url = models.URLField(max_length=500, blank=True)
    job_description = models.TextField(blank=True)

    # Application details
    work_type = models.CharField(
        max_length=20,
        choices=WorkType.choices,
        default=WorkType.NOT_SPECIFIED
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.WISHLIST
    )

    # Stores the status before the first scheduled interview.
    status_before_interview = models.CharField(
        max_length=20,
        choices=Status.choices,
        null=True,
        blank=True,
        editable=False
    )

    salary_min = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True
    )
    salary_max = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True
    )
    salary_currency = models.CharField(max_length=3, default="PHP")
    date_applied = models.DateField(null=True, blank=True)

    # Record timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "status"]),
        ]

    def __str__(self):
        return f"{self.job_title} at {self.company_name}"
