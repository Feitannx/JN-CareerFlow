
from django.db import transaction
from django.db.models import Count, Q

from rest_framework import generics, permissions, filters
from rest_framework.views import APIView
from rest_framework.response import Response

from django_filters.rest_framework import DjangoFilterBackend

from notifications.models import Notification
from notifications.utils import create_notification

from .models import JobApplication
from .serializers import JobApplicationSerializer


class JobApplicationListCreateView(generics.ListCreateAPIView):
    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    filterset_fields = ["status", "work_type"]
    search_fields = ["job_title", "company_name", "location"]

    ordering_fields = [
        "created_at",
        "updated_at",
        "date_applied",
        "salary_min",
        "salary_max",
        "job_title",
        "company_name",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):
        return JobApplication.objects.filter(user=self.request.user)

    @transaction.atomic
    def perform_create(self, serializer):
        application = serializer.save(user=self.request.user)

        create_notification(
            user=self.request.user,
            title="Application Added",
            message=(
                f"Your application for {application.job_title} "
                f"at {application.company_name} has been added successfully."
            ),
            notification_type=Notification.NotificationType.APPLICATION_UPDATE,
            related_application=application,
        )


class JobApplicationDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return JobApplication.objects.filter(user=self.request.user)

    @transaction.atomic
    def perform_update(self, serializer):
        application = serializer.instance
        old_status = application.status

        updated_application = serializer.save()

        if old_status != updated_application.status:
            create_notification(
                user=self.request.user,
                title="Application Status Updated",
                message=(
                    f"Your application for {updated_application.job_title} "
                    f"at {updated_application.company_name} has changed "
                    f"from {dict(JobApplication.Status.choices).get(old_status, old_status)} "
                    f"to {updated_application.get_status_display()}."
                ),
                notification_type=Notification.NotificationType.APPLICATION_UPDATE,
                related_application=updated_application,
            )


class DashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        applications = JobApplication.objects.filter(user=request.user)

        stats = applications.aggregate(
            total_applications=Count("id"),
            wishlist=Count(
                "id",
                filter=Q(status=JobApplication.Status.WISHLIST),
            ),
            applied=Count(
                "id",
                filter=Q(status=JobApplication.Status.APPLIED),
            ),
            assessment=Count(
                "id",
                filter=Q(status=JobApplication.Status.ASSESSMENT),
            ),
            interviews=Count(
                "id",
                filter=Q(status=JobApplication.Status.INTERVIEW),
            ),
            offers_received=Count(
                "id",
                filter=Q(status=JobApplication.Status.OFFER),
            ),
            rejected=Count(
                "id",
                filter=Q(status=JobApplication.Status.REJECTED),
            ),
            withdrawn=Count(
                "id",
                filter=Q(status=JobApplication.Status.WITHDRAWN),
            ),
        )

        stats["pending_applications"] = (
            stats["applied"]
            + stats["assessment"]
            + stats["interviews"]
        )

        return Response(stats)
