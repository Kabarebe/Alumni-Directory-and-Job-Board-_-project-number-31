from django.contrib import admin
from .models import Profile, Alumni, Job


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ("id", "role", "created_at")


@admin.register(Alumni)
class AlumniAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "name",
        "grad_year",
        "employer",
        "verified"
    )
    list_filter = ("verified", "grad_year")
    search_fields = ("name", "employer")


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "company", "posted_by", "created_at")
    search_fields = ("title", "company")