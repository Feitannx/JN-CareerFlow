
from django.contrib import admin
from django.urls import path, include


urlpatterns = [
    path("admin/", admin.site.urls),

    # API endpoints
    path("api/accounts/", include("accounts.urls")),
    path("api/applications/", include("applications.urls")),
    path("api/interviews/", include("job_interviews.urls")),
    path("api/notes/", include("notes.urls")),
    path("api/dashboard/", include("dashboard.urls")),
    path("api/notifications/", include("notifications.urls")),
]
