
from rest_framework import generics, permissions, serializers
from .serializers import RegisterSerializer, UserProfileSerializer
from django.contrib.auth import get_user_model
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .tokens import email_verification_token
from .email_utils import send_verification_email

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def perform_create(self, serializer):
        user = serializer.save()

        # Send email verification link
        send_verification_email(user)


class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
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

        try:
            user_id = force_str(urlsafe_base64_decode(uid))
            user = get_user_model().objects.get(pk=user_id)

        except (
            TypeError,
            ValueError,
            OverflowError,
            get_user_model().DoesNotExist,
        ):
            return Response(
                {"detail": "Invalid verification link."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if user.is_active:
            return Response(
                {"detail": "This email address has already been verified."},
                status=status.HTTP_200_OK
            )

        if not email_verification_token.check_token(user, token):
            return Response(
                {"detail": "Verification link is invalid or has expired."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.is_active = True
        user.save(update_fields=["is_active"])

        return Response(
            {"detail": "Your email address has been successfully verified."},
            status=status.HTTP_200_OK
        )


class ResendVerificationEmailView(APIView):
    permission_classes = [permissions.AllowAny]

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

        user = User.objects.filter(email__iexact=validated_email).first()

        if user and not user.is_active:
            send_verification_email(user)

        return Response(
            {
                "detail": (
                    "If an unverified account exists with this email address, "
                    "a new verification link has been sent."
                )
            },
            status=status.HTTP_200_OK
        )