
from rest_framework import serializers
from .models import JobApplication


class JobApplicationSerializer(serializers.ModelSerializer):

    class Meta:
        model = JobApplication
        fields = [
            "id",
            "user",
            "job_title",
            "company_name",
            "location",
            "job_url",
            "job_description",
            "work_type",
            "status",
            "salary_min",
            "salary_max",
            "salary_currency",
            "date_applied",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "user",
            "created_at",
            "updated_at",
        ]


    # Prevent setting Interview status without an interview record.
    def validate_status(self, value):
        if value == JobApplication.Status.INTERVIEW:
            if (
                self.instance is None
                or not self.instance.interviews.exists()
            ):
                raise serializers.ValidationError(
                    "Please schedule an interview before setting "
                    "the application status to Interview."
                )

        return value

    # Validate minimum salary
    def validate_salary_min(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError(
                "Minimum salary cannot be negative."
            )

        return value

    # Validate maximum salary
    def validate_salary_max(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError(
                "Maximum salary cannot be negative."
            )

        return value

    # Validate salary range
    def validate(self, attrs):
        salary_min = attrs.get(
            "salary_min",
            self.instance.salary_min if self.instance else None
        )

        salary_max = attrs.get(
            "salary_max",
            self.instance.salary_max if self.instance else None
        )

        if (
            salary_min is not None
            and salary_max is not None
            and salary_min > salary_max
        ):
            raise serializers.ValidationError({
                "salary_max": (
                    "Maximum salary must be greater than "
                    "or equal to minimum salary."
                )
            })

        return attrs
