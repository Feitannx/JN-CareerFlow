
import logging

from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode

from rest_framework import generics, permissions, serializers, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from .serializers import RegisterSerializer, UserProfileSerializer
from .tokens import email_verification_token
from .email_utils import send_verification_email


logger = logging.getLogger(__name__)


def send_verification_email_safely(user):
    """
    Send a verification email without allowing email failures
    to interrupt the API request.
    """
    try:
        sent = send_verification_email(user)

        if not sent:
            logger.warning(
                "Verification email was not sent. User ID: %s",
                user.pk
            )

    except Exception:
        logger.exception(
            "Failed to send verification email. User ID: %s",
            user.pk
        )


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def perform_create(self, serializer):
        with transaction.atomic():
            user = serializer.save()

            # Send email only after the account transaction commits.
            transaction.on_commit(
                lambda: send_verification_email_safely(user)
            )


class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        # Users can only access their own profile.
        return self.request.user


class VerifyEmailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        uid = request.query_params.get("uid")
        token = request.query_params.get("token")

        if not uid or not token:
            return Response(
                {"detail": "Verification link is incomplete."},
                status=status.HTTP_400_BAD_REQUEST
            )

        User = get_user_model()

        try:
            user_id = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=user_id)

        except (
            TypeError,
            ValueError,
            OverflowError,
            User.DoesNotExist,
        ):
            return Response(
                {"detail": "Invalid verification link."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if user.is_active:
            return Response(
                {
                    "detail": (
                        "This email address has already been verified."
                    )
                },
                status=status.HTTP_200_OK
            )

        if not email_verification_token.check_token(user, token):
            return Response(
                {
                    "detail": (
                        "Verification link is invalid or has expired."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        user.is_active = True
        user.save(update_fields=["is_active"])

        return Response(
            {
                "detail": (
                    "Your email address has been successfully verified."
                )
            },
            status=status.HTTP_200_OK
        )


class ResendVerificationEmailView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "resend_verification"

    def post(self, request):
        email = request.data.get("email")

        email_serializer = serializers.EmailField()

        try:
            validated_email = email_serializer.run_validation(email)

        except serializers.ValidationError:
            return Response(
                {"email": ["Please provide a valid email address."]},
                status=status.HTTP_400_BAD_REQUEST
            )

        User = get_user_model()

        user = User.objects.filter(
            email__iexact=validated_email
        ).first()

        if user and not user.is_active:
            send_verification_email_safely(user)

        # Keep the response identical whether the account exists or not.
        return Response(
            {
                "detail": (
                    "If an unverified account exists with this email address, "
                    "a new verification link has been sent."
                )
            },
            status=status.HTTP_200_OK
        )
