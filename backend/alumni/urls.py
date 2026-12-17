
from django.urls import path
from . import views

urlpatterns = [
    # Alumni
    path("alumni/", views.AlumniListView.as_view(), name="alumni-list"),
    path("alumni/<int:pk>/", views.AlumniDetailView.as_view(), name="alumni-detail"),

    # My Profile
    path("profile/me/", views.MyProfileView.as_view(), name="my-profile"),

    # Jobs
    path("jobs/", views.JobListView.as_view(), name="job-list"),
    path("jobs/create/", views.JobCreateView.as_view(), name="job-create"),
    path("jobs/<int:pk>/", views.JobDetailView.as_view(), name="job-detail"),
    path("jobs/<int:pk>/manage/", views.JobManageView.as_view(), name="job-manage"),

    # Job Applications
    path(
        "jobs/<int:job_id>/apply/",
        views.JobApplicationCreateView.as_view(),
        name="job-apply"
    ),
    path(
        "applications/my/",
        views.MyApplicationsView.as_view(),
        name="my-applications"
    ),
    path(
        "applications/received/",
        views.ReceivedApplicationsView.as_view(),
        name="received-applications"
    ),
    path(
        "applications/<int:application_id>/status/",
        views.ApplicationStatusUpdateView.as_view(),
        name="application-status-update"
    ),

    # Analytics
    path("analytics/alumni/", views.AlumniAnalyticsView.as_view(), name="alumni-analytics"),

    # Admin
    path("admin/alumni/", views.AdminAlumniListView.as_view(), name="admin-alumni-list"),
    path("admin/alumni/<int:pk>/verify/", views.AdminAlumniVerifyView.as_view(), name="admin-alumni-verify"),
]
