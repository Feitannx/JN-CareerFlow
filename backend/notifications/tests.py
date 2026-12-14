
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Notification
from .utils import create_notification

User = get_user_model()


class NotificationAPITestCase(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email="user1@example.com",
            password="TestPassword123!",
        )

        self.other_user = User.objects.create_user(
            email="user2@example.com",
            password="TestPassword123!",
        )

        self.notification = Notification.objects.create(
            user=self.user,
            title="Application Added",
            message="Your job application was successfully added.",
            notification_type=Notification.NotificationType.APPLICATION_UPDATE,
        )

        self.other_notification = Notification.objects.create(
            user=self.other_user,
            title="Interview Scheduled",
            message="Your interview has been scheduled.",
            notification_type=Notification.NotificationType.INTERVIEW_UPDATE,
        )

        self.client.force_authenticate(user=self.user)

    def test_notification_list_returns_only_user_notifications(self):
        response = self.client.get(reverse("notification-list"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertEqual(
            response.data["results"][0]["id"],
            self.notification.id,
        )

    def test_notification_list_requires_authentication(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(reverse("notification-list"))

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_unread_count_returns_correct_count(self):
        Notification.objects.create(
            user=self.user,
            title="Another Notification",
            message="This is another notification.",
        )

        response = self.client.get(
            reverse("notification-unread-count")
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["unread_count"], 2)

    def test_unread_count_is_user_specific(self):
        response = self.client.get(
            reverse("notification-unread-count")
        )

        self.assertEqual(response.data["unread_count"], 1)

    def test_mark_notification_as_read(self):
        response = self.client.patch(
            reverse(
                "notification-mark-read",
                kwargs={"pk": self.notification.id},
            )
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.notification.refresh_from_db()
        self.assertTrue(self.notification.is_read)

    def test_user_cannot_mark_another_users_notification_as_read(self):
        response = self.client.patch(
            reverse(
                "notification-mark-read",
                kwargs={"pk": self.other_notification.id},
            )
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        self.other_notification.refresh_from_db()
        self.assertFalse(self.other_notification.is_read)

    def test_mark_all_notifications_as_read(self):
        Notification.objects.create(
            user=self.user,
            title="Second Notification",
            message="Another unread notification.",
        )

        response = self.client.patch(
            reverse("notification-mark-all-read")
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["updated_count"], 2)

        self.assertFalse(
            Notification.objects.filter(
                user=self.user,
                is_read=False,
            ).exists()
        )

    def test_mark_all_read_does_not_affect_other_users(self):
        response = self.client.patch(
            reverse("notification-mark-all-read")
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.other_notification.refresh_from_db()
        self.assertFalse(self.other_notification.is_read)

    def test_delete_notification(self):
        response = self.client.delete(
            reverse(
                "notification-delete",
                kwargs={"pk": self.notification.id},
            )
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        self.assertFalse(
            Notification.objects.filter(
                pk=self.notification.id
            ).exists()
        )

    def test_user_cannot_delete_another_users_notification(self):
        response = self.client.delete(
            reverse(
                "notification-delete",
                kwargs={"pk": self.other_notification.id},
            )
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        self.assertTrue(
            Notification.objects.filter(
                pk=self.other_notification.id
            ).exists()
        )

    def test_create_notification_utility(self):
        notification = create_notification(
            user=self.user,
            title="Test Notification",
            message="Testing the notification utility.",
            notification_type=Notification.NotificationType.SYSTEM,
        )

        self.assertEqual(notification.user, self.user)
        self.assertEqual(notification.title, "Test Notification")
        self.assertEqual(
            notification.notification_type,
            Notification.NotificationType.SYSTEM,
        )
        self.assertFalse(notification.is_read)
