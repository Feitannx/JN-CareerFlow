
from rest_framework import generics, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import JobApplication
from .serializers import JobApplicationSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Count, Q


class JobApplicationListCreateView(generics.ListCreateAPIView):
    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    # Search, filtering, and ordering
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    filterset_fields = ["status", "work_type"]

    search_fields = [
        "job_title",
        "company_name",
        "location",
    ]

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

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class JobApplicationDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = JobApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return JobApplication.objects.filter(user=self.request.user)


class DashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        applications = JobApplication.objects.filter(
            user=request.user
        )

        stats = applications.aggregate(
            total_applications=Count("id"),
            wishlist=Count(
                "id",
                filter=Q(status=JobApplication.Status.WISHLIST)
            ),
            applied=Count(
                "id",
                filter=Q(status=JobApplication.Status.APPLIED)
            ),
            assessment=Count(
                "id",
                filter=Q(status=JobApplication.Status.ASSESSMENT)
            ),
            interviews=Count(
                "id",
                filter=Q(status=JobApplication.Status.INTERVIEW)
            ),
            offers_received=Count(
                "id",
                filter=Q(status=JobApplication.Status.OFFER)
            ),
            rejected=Count(
                "id",
                filter=Q(status=JobApplication.Status.REJECTED)
            ),
            withdrawn=Count(
                "id",
                filter=Q(status=JobApplication.Status.WITHDRAWN)
            ),
        )

        stats["pending_applications"] = (
            stats["applied"] + stats["assessment"] + stats["interviews"]
        )

        return Response(stats)