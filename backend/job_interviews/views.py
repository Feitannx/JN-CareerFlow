
from rest_framework import generics, permissions

from .models import Interview
from .serializers import InterviewSerializer


class InterviewListCreateView(generics.ListCreateAPIView):
    serializer_class = InterviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Interview.objects.filter(
            user=self.request.user,
            job_application__user=self.request.user
        ).select_related("job_application")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class InterviewDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = InterviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Interview.objects.filter(
            user=self.request.user,
            job_application__user=self.request.user
        ).select_related("job_application")
