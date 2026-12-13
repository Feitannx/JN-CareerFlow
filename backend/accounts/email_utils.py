
from urllib.parse import urlencode

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.utils.encoding import force_bytes
from django.utils.html import escape
from django.utils.http import urlsafe_base64_encode

from .tokens import email_verification_token


User = get_user_model()


def send_verification_email(user):
    """
    Generate and send an email verification link to a user.
    """

    # Generate URL-safe user ID and verification token.
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = email_verification_token.make_token(user)

    # Build verification URL.
    query_params = urlencode({
        "uid": uid,
        "token": token,
    })

    frontend_url = settings.FRONTEND_URL.rstrip("/")

    verification_url = (
        f"{frontend_url}/verify-email?{query_params}"
    )

    # Escape user-controlled content before inserting it into HTML.
    safe_first_name = escape(user.first_name)

    subject = "Verify your JN CareerFlow account"

    message = (
        f"Hello {user.first_name},\n\n"
        "Thank you for registering with JN CareerFlow!\n\n"
        "Please verify your email address by opening the link below:\n\n"
        f"{verification_url}\n\n"
        "If you did not create this account, you can ignore this email."
    )

    html_message = f"""
        <html>
            <body>
                <h2>Welcome to JN CareerFlow!</h2>

                <p>Hello {safe_first_name},</p>

                <p>Thank you for creating an account.</p>

                <p>
                    Please verify your email address
                    by clicking the link below:
                </p>

                <p>
                    <a href="{escape(verification_url)}">
                        Verify Email Address
                    </a>
                </p>

                <p>
                    If you did not create this account,
                    you can ignore this email.
                </p>
            </body>
        </html>
    """

    return send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        html_message=html_message,
    )
