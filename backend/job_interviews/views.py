
from django.db import transaction

from rest_framework import generics, permissions

from applications.models import JobApplication
from notifications.models import Notification
from notifications.utils import create_notification

from .models import Interview
from .serializers import InterviewSerializer


def sync_application_interview_status(application_id):
    """
    Keep the application status synchronized with its scheduled interviews.

    If at least one scheduled interview exists, the application status
    should be INTERVIEW.

    When no scheduled interviews remain, restore the status that was
    saved before the first scheduled interview.
    """

    application = JobApplication.objects.select_for_update().get(
        pk=application_id
    )

    has_scheduled_interviews = Interview.objects.filter(
        job_application_id=application_id,
        status=Interview.Status.SCHEDULED
    ).exists()

    if has_scheduled_interviews:
        if application.status != JobApplication.Status.INTERVIEW:
            if application.status_before_interview is None:
                application.status_before_interview = application.status

            application.status = JobApplication.Status.INTERVIEW

            application.save(
                update_fields=[
                    "status",
                    "status_before_interview",
                    "updated_at"
                ]
            )

    else:
        if application.status == JobApplication.Status.INTERVIEW:
            application.status = (
                application.status_before_interview
                or JobApplication.Status.APPLIED
            )

            application.status_before_interview = None

            application.save(
                update_fields=[
                    "status",
                    "status_before_interview",
                    "updated_at"
                ]
            )

        elif application.status_before_interview is not None:
            application.status_before_interview = None

            application.save(
                update_fields=[
                    "status_before_interview",
                    "updated_at"
                ]
            )


def get_interview_schedule(interview):
    """
    Format the interview date and time for notification messages.
    """

    schedule = interview.scheduled_date.strftime("%B %d, %Y")

    if interview.scheduled_time:
        schedule += f" at {interview.scheduled_time.strftime('%I:%M %p')}"

    return schedule


def notify_interview_created(interview):
    """
    Create a notification when an interview is scheduled.
    """

    application = interview.job_application
    schedule = get_interview_schedule(interview)

    create_notification(
        user=interview.user,
        title="Interview Scheduled",
        message=(
            f"Your {interview.get_interview_type_display().lower()} "
            f"with {application.company_name} for "
            f"{application.job_title} is scheduled for {schedule}."
        ),
        notification_type=Notification.NotificationType.INTERVIEW_UPDATE,
        related_application=application,
        related_interview=interview,
    )


def notify_interview_updated(interview, old_status, old_date, old_time):
    """
    Create notifications for meaningful interview updates.
    """

    application = interview.job_application
    company_name = application.company_name
    job_title = application.job_title

    # Handle interview status changes first.
    if old_status != interview.status:

        if interview.status == Interview.Status.CANCELLED:
            title = "Interview Cancelled"
            message = (
                f"Your interview with {company_name} for "
                f"{job_title} has been cancelled."
            )

        elif interview.status == Interview.Status.COMPLETED:
            title = "Interview Completed"
            message = (
                f"Your interview with {company_name} for "
                f"{job_title} has been marked as completed."
            )

        elif interview.status == Interview.Status.SCHEDULED:
            title = "Interview Scheduled"
            schedule = get_interview_schedule(interview)

            message = (
                f"Your interview with {company_name} for "
                f"{job_title} is scheduled for {schedule}."
            )

        else:
            return

        create_notification(
            user=interview.user,
            title=title,
            message=message,
            notification_type=Notification.NotificationType.INTERVIEW_UPDATE,
            related_application=application,
            related_interview=interview,
        )

        return

    # Notify only when the schedule changes while still scheduled.
    schedule_changed = (
        old_date != interview.scheduled_date
        or old_time != interview.scheduled_time
    )

    if (
        schedule_changed
        and interview.status == Interview.Status.SCHEDULED
    ):
        schedule = get_interview_schedule(interview)

        create_notification(
            user=interview.user,
            title="Interview Rescheduled",
            message=(
                f"Your interview with {company_name} for "
                f"{job_title} has been rescheduled to {schedule}."
            ),
            notification_type=Notification.NotificationType.INTERVIEW_UPDATE,
            related_application=application,
            related_interview=interview,
        )


class InterviewListCreateView(generics.ListCreateAPIView):
    serializer_class = InterviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Interview.objects.filter(
            user=self.request.user,
            job_application__user=self.request.user
        ).select_related("job_application")

    @transaction.atomic
    def perform_create(self, serializer):
        interview = serializer.save(user=self.request.user)

        sync_application_interview_status(
            interview.job_application_id
        )

        notify_interview_created(interview)


class InterviewDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = InterviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Interview.objects.filter(
            user=self.request.user,
            job_application__user=self.request.user
        ).select_related("job_application")

    @transaction.atomic
    def perform_update(self, serializer):
        interview = serializer.instance

        old_application_id = interview.job_application_id
        old_status = interview.status
        old_date = interview.scheduled_date
        old_time = interview.scheduled_time

        new_application = serializer.validated_data.get(
            "job_application",
            interview.job_application
        )
        new_application_id = new_application.pk

        # Lock affected applications in a consistent order.
        application_ids = sorted({
            old_application_id,
            new_application_id
        })

        list(
            JobApplication.objects.select_for_update()
            .filter(pk__in=application_ids)
            .order_by("pk")
        )

        updated_interview = serializer.save()

        # Synchronize the original application.
        sync_application_interview_status(old_application_id)

        # Synchronize the new application if the interview was moved.
        if new_application_id != old_application_id:
            sync_application_interview_status(new_application_id)

        notify_interview_updated(
            updated_interview,
            old_status,
            old_date,
            old_time,
        )

    @transaction.atomic
    def perform_destroy(self, instance):
        application_id = instance.job_application_id

        # Lock the related application before deleting its interview.
        JobApplication.objects.select_for_update().get(
            pk=application_id
        )

        instance.delete()

        # Restore the application's previous status if no scheduled
        # interviews remain.
        sync_application_interview_status(application_id)
