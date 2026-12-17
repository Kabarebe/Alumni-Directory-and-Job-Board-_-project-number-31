
from rest_framework.permissions import BasePermission

from .models import Profile, Alumni


class IsAdmin(BasePermission):
    """Only users with the admin role can access."""

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        return Profile.objects.filter(
            id=request.user.id,
            role__iexact="admin"
        ).exists()


class IsVerifiedAlumni(BasePermission):
    """Only verified alumni can perform the permitted action."""

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False

        return Alumni.objects.filter(
            user_id=request.user.id,
            verified=True
        ).exists()


class IsJobOwnerOrAdmin(BasePermission):
    """Only the job owner or an admin can manage a job."""

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False

        # Check whether the user is an administrator.
        is_admin = Profile.objects.filter(
            id=request.user.id,
            role__iexact="admin"
        ).exists()

        # Compare IDs as strings to handle UUID/string differences.
        is_owner = (
            str(obj.posted_by.user_id) == str(request.user.id)
        )

        return is_admin or is_owner
