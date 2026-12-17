
from django.db import models


class Profile(models.Model):
    id = models.UUIDField(primary_key=True)
    role = models.CharField(max_length=20)
    created_at = models.DateTimeField()

    class Meta:
        db_table = "profiles"
        managed = False

    def __str__(self):
        return str(self.id)


class Alumni(models.Model):
    id = models.BigAutoField(primary_key=True)

    user = models.OneToOneField(
        Profile,
        on_delete=models.DO_NOTHING,
        db_column="user_id",
        null=True,
        blank=True
    )

    name = models.CharField(max_length=255)
    grad_year = models.IntegerField()
    employer = models.CharField(max_length=255)
    verified = models.BooleanField(default=False)
    created_at = models.DateTimeField()

    class Meta:
        db_table = "alumni"
        managed = False

    def __str__(self):
        return self.name


class Job(models.Model):
    id = models.BigAutoField(primary_key=True)
    title = models.CharField(max_length=255)
    company = models.CharField(max_length=255)

    posted_by = models.ForeignKey(
        Alumni,
        on_delete=models.DO_NOTHING,
        db_column="posted_by"
    )

    application_deadline = models.DateField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "jobs"
        managed = False

    def __str__(self):
        return self.title


class Application(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("reviewed", "Reviewed"),
        ("accepted", "Accepted"),
        ("rejected", "Rejected"),
    ]

    id = models.BigAutoField(primary_key=True)

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        db_column="job_id"
    )

    applicant = models.ForeignKey(
        Alumni,
        on_delete=models.CASCADE,
        db_column="applicant_id"
    )

    cover_letter = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "applications"
        managed = False

    def __str__(self):
        return f"{self.applicant.name} - {self.job.title}"
