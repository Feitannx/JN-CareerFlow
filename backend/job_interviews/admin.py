
from django.contrib import admin
from .models import Interview


@admin.register(Interview)
class InterviewAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "job_application",
        "user",
        "interview_type",
        "scheduled_date",
        "scheduled_time",
        "status",
        "created_at",
    )

    list_filter = (
        "interview_type",
        "status",
        "scheduled_date",
    )

    search_fields = (
        "job_application__job_title",
        "job_application__company_name",
        "user__email",
        "interviewer",
    )

    ordering = (
        "scheduled_date",
        "scheduled_time",
    )
