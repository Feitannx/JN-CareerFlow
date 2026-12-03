
from django.contrib import admin
from .models import JobApplication


@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    list_display = (
        "job_title",
        "company_name",
        "user",
        "work_type",
        "status",
        "date_applied",
        "created_at",
    )

    list_filter = (
        "status",
        "work_type",
        "created_at",
    )

    search_fields = (
        "job_title",
        "company_name",
        "user__email",
    )

    ordering = ("-created_at",)
