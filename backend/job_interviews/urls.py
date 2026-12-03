
from django.urls import path

from .views import (
    InterviewListCreateView,
    InterviewDetailView,
)


urlpatterns = [
    path(
        "",
        InterviewListCreateView.as_view(),
        name="interview-list-create"
    ),
    path(
        "<int:pk>/",
        InterviewDetailView.as_view(),
        name="interview-detail"
    ),
]
