
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone

from rest_framework import status
from rest_framework.test import APITestCase

from applications.models import JobApplication
from job_interviews.models import Interview


User = get_user_model()


class DashboardAPITests(APITestCase):

    def setUp(self):
        # Create two users
        self.user = User.objects.create_user(
            email="dashboardtest@example.com",
            password="TestPassword123"
        )

        self.other_user = User.objects.create_user(
            email="otherdashboard@example.com",
            password="TestPassword123"
        )

        # Create applications for the first user
        self.applied_application = JobApplication.objects.create(
            user=self.user,
            job_title="Junior Web Developer",
            company_name="Test Technology Inc.",
            status=JobApplication.Status.APPLIED
        )

        self.assessment_application = JobApplication.objects.create(
            user=self.user,
            job_title="Python Developer",
            company_name="Example Company",
            status=JobApplication.Status.ASSESSMENT
        )

        # Create an application for the second user
        self.other_application = JobApplication.objects.create(
            user=self.other_user,
            job_title="Frontend Developer",
            company_name="Other Company",
            status=JobApplication.Status.WISHLIST
        )

        # Create interviews for the first user
        self.completed_interview = Interview.objects.create(
            user=self.user,
            job_application=self.applied_application,
            interview_type=Interview.InterviewType.TECHNICAL,
            scheduled_date=timezone.localdate() - timedelta(days=2),
            status=Interview.Status.COMPLETED
        )

        self.upcoming_interview = Interview.objects.create(
            user=self.user,
            job_application=self.assessment_application,
            interview_type=Interview.InterviewType.FINAL,
            scheduled_date=timezone.localdate() + timedelta(days=5),
            status=Interview.Status.SCHEDULED
        )

        self.cancelled_interview = Interview.objects.create(
            user=self.user,
            job_application=self.assessment_application,
            interview_type=Interview.InterviewType.HR,
            scheduled_date=timezone.localdate() + timedelta(days=3),
            status=Interview.Status.CANCELLED
        )

        # Create an interview for the second user
        Interview.objects.create(
            user=self.other_user,
            job_application=self.other_application,
            interview_type=Interview.InterviewType.INITIAL,
            scheduled_date=timezone.localdate() + timedelta(days=4),
            status=Interview.Status.SCHEDULED
        )

        # Dashboard endpoint
        self.dashboard_url = reverse("dashboard-stats")

    def test_dashboard_requires_authentication(self):
        """Unauthenticated users cannot access dashboard statistics."""

        response = self.client.get(self.dashboard_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_user_can_retrieve_dashboard_statistics(self):
        """An authenticated user can retrieve dashboard statistics."""

        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.dashboard_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertIn("total_applications", response.data)
        self.assertIn("applications_by_status", response.data)
        self.assertIn("total_interviews", response.data)

    def test_application_statistics_are_calculated_correctly(self):
        """Application counts reflect the authenticated user's records."""

        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.dashboard_url)

        self.assertEqual(response.data["total_applications"], 2)

        expected_status_counts = {
            "wishlist": 0,
            "applied": 1,
            "assessment": 1,
            "interview": 0,
            "offer": 0,
            "rejected": 0,
            "withdrawn": 0
        }

        self.assertEqual(
            response.data["applications_by_status"],
            expected_status_counts
        )

    def test_interview_statistics_are_calculated_correctly(self):
        """Interview counts reflect the authenticated user's records."""

        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.dashboard_url)

        self.assertEqual(response.data["total_interviews"], 3)
        self.assertEqual(response.data["upcoming_interviews"], 1)
        self.assertEqual(response.data["completed_interviews"], 1)
        self.assertEqual(response.data["cancelled_interviews"], 1)

    def test_dashboard_statistics_exclude_other_users_records(self):
        """Dashboard statistics do not include another user's records."""

        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.dashboard_url)

        self.assertEqual(response.data["total_applications"], 2)
        self.assertEqual(response.data["total_interviews"], 3)

        self.assertEqual(
            response.data["applications_by_status"]["wishlist"],
            0
        )

    def test_other_user_receives_their_own_statistics(self):
        """A second user receives independent dashboard statistics."""

        self.client.force_authenticate(user=self.other_user)

        response = self.client.get(self.dashboard_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["total_applications"], 1)
        self.assertEqual(
            response.data["applications_by_status"]["wishlist"],
            1
        )
        self.assertEqual(response.data["total_interviews"], 1)
        self.assertEqual(response.data["upcoming_interviews"], 1)
        self.assertEqual(response.data["completed_interviews"], 0)
        self.assertEqual(response.data["cancelled_interviews"], 0)
