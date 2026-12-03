
from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase


User = get_user_model()


class AccountsAPITests(APITestCase):

    def setUp(self):
        # Create a test user for authentication and profile tests
        self.user = User.objects.create_user(
            email="accounttest@example.com",
            password="TestPassword123",
            first_name="Test",
            last_name="Account"
        )

        # API endpoint URLs
        self.register_url = reverse("register")
        self.login_url = reverse("token_obtain_pair")
        self.profile_url = reverse("user-profile")

    def test_user_registration(self):
        """A user can register with valid information."""

        data = {
            "email": "newuser@example.com",
            "first_name": "New",
            "last_name": "User",
            "password": "NewPassword123",
            "password_confirm": "NewPassword123"
        }

        response = self.client.post(
            self.register_url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            User.objects.filter(email="newuser@example.com").exists()
        )

    def test_registration_rejects_mismatched_passwords(self):
        """Registration fails when passwords do not match."""

        data = {
            "email": "mismatch@example.com",
            "first_name": "Mismatch",
            "last_name": "User",
            "password": "Password123",
            "password_confirm": "DifferentPassword123"
        }

        response = self.client.post(
            self.register_url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(
            User.objects.filter(email="mismatch@example.com").exists()
        )

    def test_user_can_login_with_valid_credentials(self):
        """A registered user can obtain JWT tokens."""

        data = {
            "email": "accounttest@example.com",
            "password": "TestPassword123"
        }

        response = self.client.post(
            self.login_url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_login_rejects_invalid_credentials(self):
        """Login fails when the password is incorrect."""

        data = {
            "email": "accounttest@example.com",
            "password": "WrongPassword123"
        }

        response = self.client.post(
            self.login_url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_profile_requires_authentication(self):
        """Unauthenticated users cannot access the profile endpoint."""

        response = self.client.get(self.profile_url)

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_user_can_retrieve_own_profile(self):
        """An authenticated user can retrieve their own profile."""

        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.profile_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["email"], self.user.email)
        self.assertEqual(response.data["first_name"], "Test")

    def test_user_can_update_own_profile(self):
        """An authenticated user can update their own profile."""

        self.client.force_authenticate(user=self.user)

        data = {
            "professional_title": "Junior Web Developer",
            "location": "Cavite, Philippines",
            "profile_summary": "Interested in building web applications."
        }

        response = self.client.patch(
            self.profile_url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.professional_title,
            "Junior Web Developer"
        )
        self.assertEqual(
            self.user.location,
            "Cavite, Philippines"
        )
