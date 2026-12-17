
from django.db.models import Count
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from .permissions import IsAdmin, IsVerifiedAlumni, IsJobOwnerOrAdmin
from .models import Alumni, Job, Application, Profile
from .serializers import (
    AlumniSerializer,
    JobSerializer,
    MyProfileSerializer,
    ApplicationSerializer,
)


# List all alumni
class AlumniListView(generics.ListAPIView):
    queryset = Alumni.objects.all().order_by("id")
    serializer_class = AlumniSerializer


# View one alumnus
class AlumniDetailView(generics.RetrieveAPIView):
    queryset = Alumni.objects.all()
    serializer_class = AlumniSerializer


# View and update logged-in alumnus's profile
class MyProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = MyProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Alumni.objects.filter(user_id=self.request.user.id)

    def get_object(self):
        return generics.get_object_or_404(self.get_queryset())


# List all jobs
class JobListView(generics.ListAPIView):
    queryset = Job.objects.all().order_by("-created_at")
    serializer_class = JobSerializer


# View one job
class JobDetailView(generics.RetrieveAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer


# Count alumni per employer
class AlumniAnalyticsView(APIView):
    def get(self, request):
        data = (
            Alumni.objects
            .values("employer")
            .annotate(total=Count("id"))
            .order_by("-total")
        )

        return Response(data)


# Create a job - verified alumni only
class JobCreateView(generics.CreateAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    permission_classes = [IsVerifiedAlumni]

    def perform_create(self, serializer):
        alumnus = Alumni.objects.filter(
            user_id=self.request.user.id,
            verified=True
        ).first()

        if not alumnus:
            raise PermissionDenied(
                "Only verified alumni can post jobs."
            )

        serializer.save(posted_by=alumnus)


# Update or delete a job - owner or admin only
class JobManageView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    permission_classes = [
        IsAuthenticated,
        IsJobOwnerOrAdmin,
    ]


# Submit an application
class JobApplicationCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, job_id):
        job = generics.get_object_or_404(Job, pk=job_id)

        # Reject applications after the deadline
        if (
            job.application_deadline is not None
            and timezone.localdate() > job.application_deadline
        ):
            return Response(
                {
                    "error": "The application deadline for this job has passed. Applications are closed."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        alumnus = Alumni.objects.filter(
            user_id=request.user.id
        ).first()

        if not alumnus:
            return Response(
                {"error": "You must have an alumni profile to apply."},
                status=status.HTTP_403_FORBIDDEN
            )

        if job.posted_by_id == alumnus.id:
            return Response(
                {"error": "You cannot apply for your own job."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if Application.objects.filter(
            job=job,
            applicant=alumnus
        ).exists():
            return Response(
                {"error": "You have already applied for this job."},
                status=status.HTTP_400_BAD_REQUEST
            )

        cover_letter = request.data.get("cover_letter", "").strip()

        if not cover_letter:
            return Response(
                {"error": "Please provide a cover letter."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = ApplicationSerializer(
            data={"cover_letter": cover_letter}
        )

        if serializer.is_valid():
            application = serializer.save(
                job=job,
                applicant=alumnus
            )

            return Response(
                ApplicationSerializer(application).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# View applications submitted by the logged-in alumnus
class MyApplicationsView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        alumnus = Alumni.objects.filter(
            user_id=self.request.user.id
        ).first()

        if not alumnus:
            return Application.objects.none()

        return Application.objects.filter(
            applicant=alumnus
        ).select_related(
            "job",
            "applicant"
        ).order_by("-created_at")


# View applications received for jobs owned by the logged-in alumnus
# Administrators can view all applications
class ReceivedApplicationsView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if Profile.objects.filter(
            id=self.request.user.id,
            role__iexact="admin"
        ).exists():
            return Application.objects.select_related(
                "job", "applicant"
            ).order_by("-created_at")

        alumnus = Alumni.objects.filter(
            user_id=self.request.user.id
        ).first()

        if not alumnus:
            return Application.objects.none()

        return Application.objects.filter(
            job__posted_by=alumnus
        ).select_related(
            "job", "applicant"
        ).order_by("-created_at")


# Job owner or administrator updates application status
class ApplicationStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, application_id):
        application = generics.get_object_or_404(
            Application.objects.select_related(
                "job", "job__posted_by"
            ),
            pk=application_id
        )

        is_admin = Profile.objects.filter(
            id=request.user.id,
            role__iexact="admin"
        ).exists()

        alumnus = Alumni.objects.filter(
            user_id=request.user.id
        ).first()

        is_owner = (
            alumnus is not None
            and application.job.posted_by_id == alumnus.id
        )

        if not (is_admin or is_owner):
            return Response(
                {"error": "You are not allowed to manage this application."},
                status=status.HTTP_403_FORBIDDEN
            )

        new_status = request.data.get("status")

        allowed_statuses = [
            "pending",
            "reviewed",
            "accepted",
            "rejected",
        ]

        if new_status not in allowed_statuses:
            return Response(
                {
                    "error": "Invalid status.",
                    "allowed_statuses": allowed_statuses
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        application.status = new_status
        application.save(update_fields=["status"])

        return Response(ApplicationSerializer(application).data)


# Admin: view all alumni
class AdminAlumniListView(generics.ListAPIView):
    queryset = Alumni.objects.all().order_by("id")
    serializer_class = AlumniSerializer
    permission_classes = [IsAdmin]


# Admin: verify or unverify an alumnus
class AdminAlumniVerifyView(APIView):
    permission_classes = [IsAdmin]

    def patch(self, request, pk):
        alumnus = generics.get_object_or_404(Alumni, pk=pk)

        verified = request.data.get("verified")

        if not isinstance(verified, bool):
            return Response(
                {"error": "verified must be true or false."},
                status=status.HTTP_400_BAD_REQUEST
            )

        alumnus.verified = verified
        alumnus.save(update_fields=["verified"])

        return Response(AlumniSerializer(alumnus).data)
