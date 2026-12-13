
from django.contrib.auth import get_user_model
from django.urls import reverse
from django.core import mail
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode

from rest_framework import status
from rest_framework.test import APITestCase

from accounts.tokens import email_verification_token

from django.core.cache import cache
from unittest.mock import patch

User = get_user_model()


class AccountsAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email="accounttest@example.com",
            password="TestPassword123",
            first_name="Test",
            last_name="Account"
        )

        self.register_url = reverse("register")
        self.login_url = reverse("token_obtain_pair")
        self.refresh_url = reverse("token_refresh")
        self.logout_url = reverse("token_blacklist")
        self.profile_url = reverse("user-profile")
        self.verify_url = reverse("verify-email")

    # REGISTRATION TESTS

    def test_user_registration(self):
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

        user = User.objects.get(email="newuser@example.com")
        self.assertFalse(user.is_active)

    def test_registration_rejects_mismatched_passwords(self):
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

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertFalse(
            User.objects.filter(email="mismatch@example.com").exists()
        )

    def test_registration_rejects_common_password(self):
        data = {
            "email": "weakpassword@example.com",
            "first_name": "Weak",
            "last_name": "Password",
            "password": "password123",
            "password_confirm": "password123"
        }

        response = self.client.post(
            self.register_url,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertFalse(
            User.objects.filter(
                email="weakpassword@example.com"
            ).exists()
        )

    def test_registration_rejects_duplicate_email_with_different_case(self):
        data = {
            "email": "AccountTest@Example.com",
            "first_name": "Duplicate",
            "last_name": "Account",
            "password": "StrongUniquePassword987!",
            "password_confirm": "StrongUniquePassword987!"
        }

        response = self.client.post(
            self.register_url,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(
            User.objects.filter(
                email__iexact="accounttest@example.com"
            ).count(),
            1
        )

    
    def test_registration_sends_verification_email(self):
        from django.test import override_settings

        data = {
            "email": "newuser@example.com",
            "password": "StrongUniquePassword987!",
            "password_confirm": "StrongUniquePassword987!",
            "first_name": "New",
            "last_name": "User",
        }

        with override_settings(
            EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend"
        ):
            with self.captureOnCommitCallbacks(execute=True):
                response = self.client.post(
                    self.register_url,
                    data,
                    format="json"
                )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(len(mail.outbox), 1)
        self.assertEqual(
            mail.outbox[0].to,
            ["newuser@example.com"]
        )
        self.assertIn("/verify-email?", mail.outbox[0].body)



    def test_registration_succeeds_when_verification_email_fails(self):
        data = {
            "email": "emailfailure@example.com",
            "password": "StrongUniquePassword987!",
            "password_confirm": "StrongUniquePassword987!",
            "first_name": "Email",
            "last_name": "Failure",
        }

        with patch(
            "accounts.views.send_verification_email",
            side_effect=Exception("Email server unavailable")
        ):
            with self.captureOnCommitCallbacks(execute=True):
                response = self.client.post(
                    self.register_url,
                    data,
                    format="json"
                )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        user = User.objects.get(
            email="emailfailure@example.com"
        )

        self.assertFalse(user.is_active)

    def test_resend_returns_success_when_verification_email_fails(self):
        cache.clear()

        inactive_user = User.objects.create_user(
            email="resendfailure@example.com",
            password="TestPassword123",
            is_active=False
        )

        resend_url = reverse("resend-verification")

        with patch(
            "accounts.views.send_verification_email",
            side_effect=Exception("Email server unavailable")
        ):
            response = self.client.post(
                resend_url,
                {"email": inactive_user.email},
                format="json"
            )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["detail"],
            (
                "If an unverified account exists with this email address, "
                "a new verification link has been sent."
            )
        )

        inactive_user.refresh_from_db()
        self.assertFalse(inactive_user.is_active)

    # LOGIN TESTS

    def test_user_can_login_with_valid_credentials(self):
        response = self.client.post(
            self.login_url,
            {
                "email": "accounttest@example.com",
                "password": "TestPassword123"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_login_rejects_invalid_credentials(self):
        response = self.client.post(
            self.login_url,
            {
                "email": "accounttest@example.com",
                "password": "WrongPassword123"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_login_rejects_unverified_account(self):
        inactive_user = User.objects.create_user(
            email="unverified@example.com",
            password="TestPassword123",
            is_active=False
        )

        response = self.client.post(
            self.login_url,
            {
                "email": inactive_user.email,
                "password": "TestPassword123"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    # JWT TOKEN TESTS

    def test_refresh_token_rotation(self):
        login_response = self.client.post(
            self.login_url,
            {
                "email": "accounttest@example.com",
                "password": "TestPassword123"
            },
            format="json"
        )

        self.assertEqual(login_response.status_code, status.HTTP_200_OK)

        old_refresh_token = login_response.data["refresh"]

        refresh_response = self.client.post(
            self.refresh_url,
            {"refresh": old_refresh_token},
            format="json"
        )

        self.assertEqual(
            refresh_response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn("access", refresh_response.data)
        self.assertIn("refresh", refresh_response.data)

        new_refresh_token = refresh_response.data["refresh"]

        self.assertNotEqual(old_refresh_token, new_refresh_token)

        old_token_response = self.client.post(
            self.refresh_url,
            {"refresh": old_refresh_token},
            format="json"
        )

        self.assertEqual(
            old_token_response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_logout_blacklists_refresh_token(self):
        login_response = self.client.post(
            self.login_url,
            {
                "email": "accounttest@example.com",
                "password": "TestPassword123"
            },
            format="json"
        )

        self.assertEqual(login_response.status_code, status.HTTP_200_OK)

        refresh_token = login_response.data["refresh"]

        logout_response = self.client.post(
            self.logout_url,
            {"refresh": refresh_token},
            format="json"
        )

        self.assertEqual(
            logout_response.status_code,
            status.HTTP_200_OK
        )

        refresh_response = self.client.post(
            self.refresh_url,
            {"refresh": refresh_token},
            format="json"
        )

        self.assertEqual(
            refresh_response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    # EMAIL VERIFICATION TESTS

    def test_user_can_verify_email_with_valid_token(self):
        inactive_user = User.objects.create_user(
            email="verify@example.com",
            password="TestPassword123",
            is_active=False
        )

        uid = urlsafe_base64_encode(
            force_bytes(inactive_user.pk)
        )

        token = email_verification_token.make_token(inactive_user)

        response = self.client.get(
            self.verify_url,
            {
                "uid": uid,
                "token": token
            }
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        inactive_user.refresh_from_db()
        self.assertTrue(inactive_user.is_active)

    def test_email_verification_token_cannot_be_reused(self):
        inactive_user = User.objects.create_user(
            email="reuse@example.com",
            password="TestPassword123",
            is_active=False
        )

        uid = urlsafe_base64_encode(
            force_bytes(inactive_user.pk)
        )

        token = email_verification_token.make_token(inactive_user)

        first_response = self.client.get(
            self.verify_url,
            {"uid": uid, "token": token}
        )

        self.assertEqual(first_response.status_code, status.HTTP_200_OK)

        second_response = self.client.get(
            self.verify_url,
            {"uid": uid, "token": token}
        )

        self.assertEqual(second_response.status_code, status.HTTP_200_OK)

        inactive_user.refresh_from_db()
        self.assertTrue(inactive_user.is_active)

    def test_email_verification_rejects_invalid_token(self):
        inactive_user = User.objects.create_user(
            email="invalidtoken@example.com",
            password="TestPassword123",
            is_active=False
        )

        uid = urlsafe_base64_encode(
            force_bytes(inactive_user.pk)
        )

        response = self.client.get(
            self.verify_url,
            {
                "uid": uid,
                "token": "invalid-token"
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        inactive_user.refresh_from_db()
        self.assertFalse(inactive_user.is_active)

    # PROFILE TESTS

    def test_profile_requires_authentication(self):
        response = self.client.get(self.profile_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_user_can_retrieve_own_profile(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.profile_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["email"], self.user.email)
        self.assertEqual(response.data["first_name"], "Test")

    def test_user_can_update_own_profile(self):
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

    def test_resend_verification_email_is_throttled(self):
        cache.clear()

        resend_url = reverse("resend-verification")
        data = {"email": "unverified@example.com"}

        # First three requests should be accepted.
        for _ in range(3):
            response = self.client.post(resend_url, data)
            self.assertEqual(response.status_code, status.HTTP_200_OK)

        # Fourth request should be throttled.
        response = self.client.post(resend_url, data)

        self.assertEqual(
            response.status_code,
            status.HTTP_429_TOO_MANY_REQUESTS
        )