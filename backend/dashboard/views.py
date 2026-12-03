from django.db.models import Count
from django.utils import timezone

from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from applications.models import JobApplication
from job_interviews.models import Interview


class DashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):

        # Get the authenticated user's applications
        applications = JobApplication.objects.filter(
            user=request.user
        )

        # Count applications by status
        application_status_counts = applications.values(
            "status"
        ).annotate(
            total=Count("id")
        )

        applications_by_status = {
            status: 0
            for status, _ in JobApplication.Status.choices
        }

        for item in application_status_counts:
            applications_by_status[item["status"]] = item["total"]

        # Get the authenticated user's interviews
        interviews = Interview.objects.filter(
            user=request.user,
            job_application__user=request.user
        )

        # Get current date and time
        now = timezone.localtime()

        # Count upcoming interviews
        upcoming_interviews = interviews.filter(
            status=Interview.Status.SCHEDULED,
            scheduled_date__gte=now.date()
        ).exclude(
            scheduled_date=now.date(),
            scheduled_time__lt=now.time()
        )

        # Prepare dashboard statistics
        data = {
            "total_applications": applications.count(),
            "applications_by_status": applications_by_status,
            "total_interviews": interviews.count(),
            "upcoming_interviews": upcoming_interviews.count(),
            "completed_interviews": interviews.filter(
                status=Interview.Status.COMPLETED
            ).count(),
            "cancelled_interviews": interviews.filter(
                status=Interview.Status.CANCELLED
            ).count(),
        }

        return Response(data)