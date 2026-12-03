
from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from .models import JobApplication


User = get_user_model()


class ApplicationsAPITests(APITestCase):

    def setUp(self):
        # Create two users for ownership tests
        self.user = User.objects.create_user(
            email="applicationtest@example.com",
            password="TestPassword123"
        )

        self.other_user = User.objects.create_user(
            email="otheruser@example.com",
            password="TestPassword123"
        )

        # API endpoint URLs
        self.list_url = reverse("application-list-create")

        # Create one application for each user
        self.application = JobApplication.objects.create(
            user=self.user,
            job_title="Junior Web Developer",
            company_name="Test Technology Inc.",
            status=JobApplication.Status.APPLIED
        )

        self.other_application = JobApplication.objects.create(
            user=self.other_user,
            job_title="Python Developer",
            company_name="Other Technology Inc.",
            status=JobApplication.Status.WISHLIST
        )

        # Authenticate as the first user
        self.client.force_authenticate(user=self.user)

    def test_user_can_create_application(self):
        """An authenticated user can create a job application."""

        data = {
            "job_title": "Frontend Developer",
            "company_name": "Example Company",
            "location": "Cavite, Philippines",
            "work_type": "remote",
            "status": "wishlist",
            "salary_min": "25000.00",
            "salary_max": "35000.00",
            "salary_currency": "PHP"
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(
            response.data["user"],
            self.user.id
        )

    def test_user_can_list_own_applications(self):
        """A user can only see their own applications."""

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["id"],
            self.application.id
        )

    def test_user_can_retrieve_own_application(self):
        """A user can retrieve their own application."""

        url = reverse(
            "application-detail",
            kwargs={"pk": self.application.id}
        )

        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data["job_title"],
            "Junior Web Developer"
        )

    def test_user_can_update_own_application(self):
        """A user can update their own application."""

        url = reverse(
            "application-detail",
            kwargs={"pk": self.application.id}
        )

        data = {
            "status": "assessment",
            "location": "Makati City"
        }

        response = self.client.patch(
            url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.application.refresh_from_db()

        self.assertEqual(
            self.application.status,
            JobApplication.Status.ASSESSMENT
        )
        self.assertEqual(
            self.application.location,
            "Makati City"
        )

    def test_user_can_delete_own_application(self):
        """A user can delete their own application."""

        url = reverse(
            "application-detail",
            kwargs={"pk": self.application.id}
        )

        response = self.client.delete(url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(
            JobApplication.objects.filter(
                id=self.application.id
            ).exists()
        )

    def test_user_cannot_retrieve_another_users_application(self):
        """A user cannot retrieve another user's application."""

        self.client.force_authenticate(user=self.other_user)

        url = reverse(
            "application-detail",
            kwargs={"pk": self.application.id}
        )

        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_cannot_update_another_users_application(self):
        """A user cannot update another user's application."""

        self.client.force_authenticate(user=self.other_user)

        url = reverse(
            "application-detail",
            kwargs={"pk": self.application.id}
        )

        response = self.client.patch(
            url,
            {"status": "offer"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_cannot_delete_another_users_application(self):
        """A user cannot delete another user's application."""

        self.client.force_authenticate(user=self.other_user)

        url = reverse(
            "application-detail",
            kwargs={"pk": self.application.id}
        )

        response = self.client.delete(url)

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        self.assertTrue(
            JobApplication.objects.filter(
                id=self.application.id
            ).exists()
        )

    def test_negative_salary_is_rejected(self):
        """An application cannot have a negative minimum salary."""

        data = {
            "job_title": "Backend Developer",
            "company_name": "Salary Test Company",
            "salary_min": "-1000.00",
            "salary_max": "30000.00"
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_minimum_salary_cannot_exceed_maximum_salary(self):
        """Minimum salary cannot be greater than maximum salary."""

        data = {
            "job_title": "Full Stack Developer",
            "company_name": "Salary Validation Company",
            "salary_min": "40000.00",
            "salary_max": "30000.00"
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_user_can_filter_applications_by_status(self):
        """A user can filter applications by status."""

        response = self.client.get(
            self.list_url,
            {"status": "applied"}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)

    def test_user_can_search_applications(self):
        """A user can search their applications by job title."""

        response = self.client.get(
            self.list_url,
            {"search": "Junior Web Developer"}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
