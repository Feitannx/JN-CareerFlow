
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
        # Create two users.
        self.user = User.objects.create_user(
            email="interviewtest@example.com",
            password="TestPassword123"
        )

        self.other_user = User.objects.create_user(
            email="otherinterview@example.com",
            password="TestPassword123"
        )

        # Create job applications for each user.
        self.application = JobApplication.objects.create(
            user=self.user,
            job_title="Junior Web Developer",
            company_name="Test Technology Inc.",
            status=JobApplication.Status.INTERVIEW,
            status_before_interview=JobApplication.Status.APPLIED
        )

        self.other_application = JobApplication.objects.create(
            user=self.other_user,
            job_title="Python Developer",
            company_name="Other Technology Inc."
        )

        # Create an existing scheduled interview.
        self.interview = Interview.objects.create(
            user=self.user,
            job_application=self.application,
            interview_type=Interview.InterviewType.TECHNICAL,
            scheduled_date=date.today() + timedelta(days=5),
            scheduled_time=time(10, 0),
            status=Interview.Status.SCHEDULED
        )

        # API endpoint URL.
        self.list_url = reverse("interview-list-create")

        # Authenticate as the first user.
        self.client.force_authenticate(user=self.user)

    def create_interview(self, application, interview_status="scheduled"):
        """
        Create an interview through the API.

        Using the API ensures the application's status synchronization
        logic is executed.
        """

        data = {
            "job_application": application.id,
            "interview_type": "technical",
            "scheduled_date": (
                date.today() + timedelta(days=10)
            ).isoformat(),
            "scheduled_time": "14:00:00",
            "status": interview_status
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        return response.data

    # =========================================
    # CREATE INTERVIEW TESTS
    # =========================================

    def test_user_can_create_interview(self):
        """A user can schedule an interview for their own application."""

        application = JobApplication.objects.create(
            user=self.user,
            job_title="Frontend Developer",
            company_name="Frontend Company",
            status=JobApplication.Status.APPLIED
        )

        data = {
            "job_application": application.id,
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

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(response.data["user"], self.user.id)
        self.assertEqual(
            response.data["job_application"],
            application.id
        )

    def test_creating_interview_updates_application_status(self):
        """Creating an interview changes the application status to interview."""

        application = JobApplication.objects.create(
            user=self.user,
            job_title="Backend Developer",
            company_name="Backend Company",
            status=JobApplication.Status.ASSESSMENT
        )

        self.create_interview(application)

        application.refresh_from_db()

        self.assertEqual(
            application.status,
            JobApplication.Status.INTERVIEW
        )

        self.assertEqual(
            application.status_before_interview,
            JobApplication.Status.ASSESSMENT
        )

    # =========================================
    # RETRIEVE AND LIST TESTS
    # =========================================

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

    # =========================================
    # UPDATE INTERVIEW TESTS
    # =========================================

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

    def test_cancelling_last_interview_restores_previous_status(self):
        """Cancelling the last scheduled interview restores the previous status."""

        application = JobApplication.objects.create(
            user=self.user,
            job_title="QA Engineer",
            company_name="QA Company",
            status=JobApplication.Status.ASSESSMENT
        )

        interview_data = self.create_interview(application)

        url = reverse(
            "interview-detail",
            kwargs={"pk": interview_data["id"]}
        )

        response = self.client.patch(
            url,
            {"status": "cancelled"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        application.refresh_from_db()

        self.assertEqual(
            application.status,
            JobApplication.Status.ASSESSMENT
        )

        self.assertIsNone(application.status_before_interview)

    def test_completing_last_interview_restores_previous_status(self):
        """Completing the last scheduled interview restores the previous status."""

        application = JobApplication.objects.create(
            user=self.user,
            job_title="Software Engineer",
            company_name="Software Company",
            status=JobApplication.Status.APPLIED
        )

        interview_data = self.create_interview(application)

        url = reverse(
            "interview-detail",
            kwargs={"pk": interview_data["id"]}
        )

        response = self.client.patch(
            url,
            {"status": "completed"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        application.refresh_from_db()

        self.assertEqual(
            application.status,
            JobApplication.Status.APPLIED
        )

        self.assertIsNone(application.status_before_interview)

    # =========================================
    # DELETE INTERVIEW TESTS
    # =========================================

    def test_user_can_delete_own_interview(self):
        """A user can delete their own interview."""

        url = reverse(
            "interview-detail",
            kwargs={"pk": self.interview.id}
        )

        response = self.client.delete(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

        self.assertFalse(
            Interview.objects.filter(
                id=self.interview.id
            ).exists()
        )

        self.application.refresh_from_db()

        self.assertEqual(
            self.application.status,
            JobApplication.Status.APPLIED
        )

    def test_deleting_last_interview_restores_previous_status(self):
        """Deleting the last scheduled interview restores the previous status."""

        application = JobApplication.objects.create(
            user=self.user,
            job_title="UI Developer",
            company_name="UI Company",
            status=JobApplication.Status.ASSESSMENT
        )

        interview_data = self.create_interview(application)

        url = reverse(
            "interview-detail",
            kwargs={"pk": interview_data["id"]}
        )

        response = self.client.delete(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

        application.refresh_from_db()

        self.assertEqual(
            application.status,
            JobApplication.Status.ASSESSMENT
        )

        self.assertIsNone(application.status_before_interview)

    def test_deleting_one_of_multiple_interviews_keeps_interview_status(self):
        """Deleting one interview does not restore status if another remains scheduled."""

        application = JobApplication.objects.create(
            user=self.user,
            job_title="Full Stack Developer",
            company_name="Full Stack Company",
            status=JobApplication.Status.APPLIED
        )

        first_interview = self.create_interview(application)
        second_interview = self.create_interview(application)

        first_url = reverse(
            "interview-detail",
            kwargs={"pk": first_interview["id"]}
        )

        response = self.client.delete(first_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

        application.refresh_from_db()

        self.assertEqual(
            application.status,
            JobApplication.Status.INTERVIEW
        )

        self.assertEqual(
            Interview.objects.filter(
                job_application=application,
                status=Interview.Status.SCHEDULED
            ).count(),
            1
        )

        # Delete the remaining scheduled interview.
        second_url = reverse(
            "interview-detail",
            kwargs={"pk": second_interview["id"]}
        )

        response = self.client.delete(second_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

        application.refresh_from_db()

        self.assertEqual(
            application.status,
            JobApplication.Status.APPLIED
        )

    # =========================================
    # MOVE INTERVIEW TESTS
    # =========================================

    def test_moving_interview_synchronizes_both_applications(self):
        """Moving an interview restores the old application and updates the new one."""

        old_application = JobApplication.objects.create(
            user=self.user,
            job_title="Old Developer Position",
            company_name="Old Company",
            status=JobApplication.Status.ASSESSMENT
        )

        new_application = JobApplication.objects.create(
            user=self.user,
            job_title="New Developer Position",
            company_name="New Company",
            status=JobApplication.Status.WISHLIST
        )

        interview_data = self.create_interview(old_application)

        url = reverse(
            "interview-detail",
            kwargs={"pk": interview_data["id"]}
        )

        response = self.client.patch(
            url,
            {"job_application": new_application.id},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        old_application.refresh_from_db()
        new_application.refresh_from_db()

        self.assertEqual(
            old_application.status,
            JobApplication.Status.ASSESSMENT
        )

        self.assertEqual(
            new_application.status,
            JobApplication.Status.INTERVIEW
        )

        self.assertEqual(
            new_application.status_before_interview,
            JobApplication.Status.WISHLIST
        )

    # =========================================
    # USER ISOLATION TESTS
    # =========================================

    def test_user_cannot_retrieve_another_users_interview(self):
        """A user cannot retrieve another user's interview."""

        self.client.force_authenticate(user=self.other_user)

        url = reverse(
            "interview-detail",
            kwargs={"pk": self.interview.id}
        )

        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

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

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_user_cannot_delete_another_users_interview(self):
        """A user cannot delete another user's interview."""

        self.client.force_authenticate(user=self.other_user)

        url = reverse(
            "interview-detail",
            kwargs={"pk": self.interview.id}
        )

        response = self.client.delete(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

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

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("job_application", response.data)
