
from django.utils import timezone
from rest_framework import serializers

from .models import Alumni, Job, Application


class AlumniSerializer(serializers.ModelSerializer):
    class Meta:
        model = Alumni
        fields = [
            "id",
            "name",
            "grad_year",
            "employer",
            "verified",
            "created_at",
        ]


class MyProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Alumni
        fields = [
            "id",
            "name",
            "grad_year",
            "employer",
            "verified",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "verified",
            "created_at",
        ]


class JobSerializer(serializers.ModelSerializer):
    posted_by_name = serializers.CharField(
        source="posted_by.name",
        read_only=True
    )

    application_deadline = serializers.DateField(
        required=True,
        allow_null=False
    )

    class Meta:
        model = Job
        fields = [
            "id",
            "title",
            "company",
            "posted_by",
            "posted_by_name",
            "application_deadline",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "posted_by",
            "posted_by_name",
            "created_at",
        ]

    def validate_application_deadline(self, value):
        if value < timezone.localdate():
            raise serializers.ValidationError(
                "Application deadline cannot be in the past."
            )

        return value


class ApplicationSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(
        source="job.title",
        read_only=True
    )

    applicant_name = serializers.CharField(
        source="applicant.name",
        read_only=True
    )

    class Meta:
        model = Application
        fields = [
            "id",
            "job",
            "job_title",
            "applicant",
            "applicant_name",
            "cover_letter",
            "status",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "job",
            "job_title",
            "applicant",
            "applicant_name",
            "status",
            "created_at",
        ]
