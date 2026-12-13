
from django.contrib.auth.tokens import PasswordResetTokenGenerator


class EmailVerificationTokenGenerator(PasswordResetTokenGenerator):
    """
    Generates secure, time-limited email verification tokens.

    Tokens become invalid when:
    - The token expires.
    - The user's email address changes.
    - The user's account becomes active.
    """

    def _make_hash_value(self, user, timestamp):
        return (
            str(user.pk)
            + str(timestamp)
            + str(user.is_active)
            + str(user.email)
        )


email_verification_token = EmailVerificationTokenGenerator()
