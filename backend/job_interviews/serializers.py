
from rest_framework import serializers
from .models import Interview
from applications.models import JobApplication


class InterviewSerializer(serializers.ModelSerializer):

    class Meta:
        model = Interview
        fields = [
            "id",
            "user",
            "job_application",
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
