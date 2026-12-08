
from rest_framework import serializers
from .models import Interview


class InterviewSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(
        source="job_application.job_title",
        read_only=True
    )

    company_name = serializers.CharField(
        source="job_application.company_name",
        read_only=True
    )

    class Meta:
        model = Interview
        fields = [
            "id",
            "user",
            "job_application",
            "job_title",
            "company_name",
            "interview_type",
            "scheduled_date",
            "scheduled_time",
            "location",
            "meeting_link",
            "interviewer",
            "notes",
            "status",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "user",
            "job_title",
            "company_name",
            "created_at",
            "updated_at",
        ]

    # Validate job application ownership
    def validate_job_application(self, value):
        request = self.context.get("request")

        if request and value.user != request.user:
            raise serializers.ValidationError(
                "You can only schedule interviews for your own job applications."
            )

        return value
