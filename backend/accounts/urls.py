
from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenBlacklistView,
)
from .views import RegisterView, UserProfileView


urlpatterns = [
    # Account registration
    path(
        "register/",
        RegisterView.as_view(),
        name="register"
    ),

    # User login
    path(
        "login/",
        TokenObtainPairView.as_view(),
        name="token_obtain_pair"
    ),

    # Refresh access token
    path(
        "token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh"
    ),

    # User logout
    path(
        "logout/",
        TokenBlacklistView.as_view(),
        name="token_blacklist"
    ),

    # User Profile
    path(
        "profile/",
        UserProfileView.as_view(),
        name="user-profile"
    ),
]
