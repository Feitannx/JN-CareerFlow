
from datetime import date, time, timedelta

from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from applications.models import JobApplication
from .models import Interview


User = get_user_model()


class InterviewAPITests(APITestCase):

    def setUp(self):
        # Create two users
        self.user = User.objects.create_user(
            email="interviewtest@example.com",
            password="TestPassword123"
        )

        self.other_user = User.objects.create_user(
            email="otherinterview@example.com",
            password="TestPassword123"
        )

        # Create job applications for each user
        self.application = JobApplication.objects.create(
            user=self.user,
            job_title="Junior Web Developer",
            company_name="Test Technology Inc."
        )

        self.other_application = JobApplication.objects.create(
            user=self.other_user,
            job_title="Python Developer",
            company_name="Other Technology Inc."
        )

        # Create an interview for the first user
        self.interview = Interview.objects.create(
            user=self.user,
            job_application=self.application,
            interview_type=Interview.InterviewType.TECHNICAL,
            scheduled_date=date.today() + timedelta(days=5),
            scheduled_time=time(10, 0),
            status=Interview.Status.SCHEDULED
        )

        # API endpoint URL
        self.list_url = reverse("interview-list-create")

        # Authenticate as the first user
        self.client.force_authenticate(user=self.user)

    def test_user_can_create_interview(self):
        """A user can schedule an interview for their own application."""

        data = {
            "job_application": self.application.id,
            "interview_type": "hr",
            "scheduled_date": (
                date.today() + timedelta(days=7)
            ).isoformat(),
            "scheduled_time": "14:00:00",
            "interviewer": "HR Manager",
            "location": "Online",
            "status": "scheduled"
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["user"], self.user.id)
        self.assertEqual(
            response.data["job_application"],
            self.application.id
        )

    def test_user_can_list_own_interviews(self):
        """A user can only see their own interviews."""

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["id"],
            self.interview.id
        )

    def test_user_can_retrieve_own_interview(self):
        """A user can retrieve their own interview."""

        url = reverse(
            "interview-detail",
            kwargs={"pk": self.interview.id}
        )

        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data["interview_type"],
            "technical"
        )

    def test_user_can_update_own_interview(self):
        """A user can update their own interview."""

        url = reverse(
            "interview-detail",
            kwargs={"pk": self.interview.id}
        )

        data = {
            "interview_type": "final",
            "status": "completed",
            "notes": "Completed the final interview."
        }

        response = self.client.patch(
            url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.interview.refresh_from_db()

        self.assertEqual(
            self.interview.interview_type,
            Interview.InterviewType.FINAL
        )
        self.assertEqual(
            self.interview.status,
            Interview.Status.COMPLETED
        )

    def test_user_can_delete_own_interview(self):
        """A user can delete their own interview."""

        url = reverse(
            "interview-detail",
            kwargs={"pk": self.interview.id}
        )

        response = self.client.delete(url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(
            Interview.objects.filter(
                id=self.interview.id
            ).exists()
        )

    def test_user_cannot_retrieve_another_users_interview(self):
        """A user cannot retrieve another user's interview."""

        self.client.force_authenticate(user=self.other_user)

        url = reverse(
            "interview-detail",
            kwargs={"pk": self.interview.id}
        )

        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_cannot_update_another_users_interview(self):
        """A user cannot update another user's interview."""

        self.client.force_authenticate(user=self.other_user)

        url = reverse(
            "interview-detail",
            kwargs={"pk": self.interview.id}
        )

        response = self.client.patch(
            url,
            {"status": "cancelled"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_cannot_delete_another_users_interview(self):
        """A user cannot delete another user's interview."""

        self.client.force_authenticate(user=self.other_user)

        url = reverse(
            "interview-detail",
            kwargs={"pk": self.interview.id}
        )

        response = self.client.delete(url)

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        self.assertTrue(
            Interview.objects.filter(
                id=self.interview.id
            ).exists()
        )

    def test_user_cannot_schedule_interview_for_another_users_application(self):
        """A user cannot schedule an interview for another user's application."""

        data = {
            "job_application": self.other_application.id,
            "interview_type": "technical",
            "scheduled_date": (
                date.today() + timedelta(days=5)
            ).isoformat(),
            "scheduled_time": "10:00:00",
            "status": "scheduled"
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("job_application", response.data)
