
from urllib.parse import urlencode
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode

from .tokens import email_verification_token


User = get_user_model()


def send_verification_email(user):
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = email_verification_token.make_token(user)

    query_params = urlencode({
        "uid": uid,
        "token": token,
    })

    verification_url = (
        f"{settings.FRONTEND_URL.rstrip('/')}/verify-email?"
        f"{query_params}"
    )

    subject = "Verify your JN CareerFlow account"

    message = (
        f"Hello {user.first_name},\n\n"
        "Thank you for registering with JN CareerFlow!\n\n"
        "Please verify your email address by opening the link below:\n\n"
        f"{verification_url}\n\n"
        "If you did not create this account, you can ignore this email."
    )

    html_message = f"""
        <h2>Welcome to JN CareerFlow!</h2>
        <p>Hello {user.first_name},</p>
        <p>Thank you for creating an account.</p>
        <p>Please verify your email address by clicking the link below:</p>
        <p>
            <a href="{verification_url}">
                Verify Email Address
            </a>
        </p>
        <p>If you did not create this account, you can ignore this email.</p>
    """

    return send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        html_message=html_message,
    )
