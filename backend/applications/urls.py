
from django.urls import path
from .views import (
    JobApplicationListCreateView,
    JobApplicationDetailView,
    DashboardStatsView,
)


urlpatterns = [
    path(
        "dashboard-stats/",
        DashboardStatsView.as_view(),
        name="dashboard-stats"
    ),
    path(
        "",
        JobApplicationListCreateView.as_view(),
        name="application-list-create"
    ),
    path(
        "<int:pk>/",
        JobApplicationDetailView.as_view(),
        name="application-detail"
    ),
]
