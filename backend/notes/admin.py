from django.contrib import admin
from .models import Note


@admin.register(Note)
class NoteAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "title",
        "job_application",
        "user",
        "created_at",
        "updated_at",
    )

    list_filter = (
        "created_at",
        "updated_at",
    )

    search_fields = (
        "title",
        "content",
        "job_application__job_title",
        "job_application__company_name",
        "user__email",
    )

    ordering = ("-updated_at",)