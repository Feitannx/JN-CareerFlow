
from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase

from applications.models import JobApplication
from .models import Note


User = get_user_model()


class NotesAPITests(APITestCase):

    def setUp(self):
        # Create two users
        self.user = User.objects.create_user(
            email="notetest@example.com",
            password="TestPassword123"
        )

        self.other_user = User.objects.create_user(
            email="othernote@example.com",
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

        # Create a note for the first user
        self.note = Note.objects.create(
            user=self.user,
            job_application=self.application,
            title="Interview Preparation",
            content="Review Python and Django concepts."
        )

        # API endpoint URL
        self.list_url = reverse("note-list-create")

        # Authenticate as the first user
        self.client.force_authenticate(user=self.user)

    def test_user_can_create_note(self):
        """A user can create a note for their own application."""

        data = {
            "job_application": self.application.id,
            "title": "Technical Interview Notes",
            "content": "Review Django REST Framework and PostgreSQL."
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

    def test_user_can_list_own_notes(self):
        """A user can only see their own notes."""

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["id"],
            self.note.id
        )

    def test_user_can_retrieve_own_note(self):
        """A user can retrieve their own note."""

        url = reverse(
            "note-detail",
            kwargs={"pk": self.note.id}
        )

        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data["title"],
            "Interview Preparation"
        )

    def test_user_can_update_own_note(self):
        """A user can update their own note."""

        url = reverse(
            "note-detail",
            kwargs={"pk": self.note.id}
        )

        data = {
            "title": "Updated Interview Notes",
            "content": "Review Python, Django, and API development."
        }

        response = self.client.patch(
            url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.note.refresh_from_db()

        self.assertEqual(
            self.note.title,
            "Updated Interview Notes"
        )
        self.assertEqual(
            self.note.content,
            "Review Python, Django, and API development."
        )

    def test_user_can_delete_own_note(self):
        """A user can delete their own note."""

        url = reverse(
            "note-detail",
            kwargs={"pk": self.note.id}
        )

        response = self.client.delete(url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(
            Note.objects.filter(id=self.note.id).exists()
        )

    def test_user_cannot_retrieve_another_users_note(self):
        """A user cannot retrieve another user's note."""

        self.client.force_authenticate(user=self.other_user)

        url = reverse(
            "note-detail",
            kwargs={"pk": self.note.id}
        )

        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_cannot_update_another_users_note(self):
        """A user cannot update another user's note."""

        self.client.force_authenticate(user=self.other_user)

        url = reverse(
            "note-detail",
            kwargs={"pk": self.note.id}
        )

        response = self.client.patch(
            url,
            {"title": "Unauthorized Update"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_cannot_delete_another_users_note(self):
        """A user cannot delete another user's note."""

        self.client.force_authenticate(user=self.other_user)

        url = reverse(
            "note-detail",
            kwargs={"pk": self.note.id}
        )

        response = self.client.delete(url)

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        self.assertTrue(
            Note.objects.filter(id=self.note.id).exists()
        )

    def test_user_cannot_create_note_for_another_users_application(self):
        """A user cannot attach a note to another user's application."""

        data = {
            "job_application": self.other_application.id,
            "title": "Unauthorized Note",
            "content": "This should not be allowed."
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("job_application", response.data)
