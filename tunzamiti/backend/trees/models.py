from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models


class Group(models.Model):
    """A school, church, community group or NGO."""

    class Type(models.TextChoices):
        SCHOOL = "school", "School"
        CHURCH = "church", "Church"
        COMMUNITY = "community", "Community group"
        NGO = "ngo", "NGO"
        OTHER = "other", "Other"

    name = models.CharField(max_length=160)
    type = models.CharField(max_length=20, choices=Type.choices, default=Type.OTHER)
    county = models.CharField(max_length=80)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL
    )

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class PlantingSite(models.Model):
    """One planting event at one site."""

    group = models.ForeignKey(Group, related_name="sites", on_delete=models.CASCADE)
    site_name = models.CharField(max_length=160)
    county = models.CharField(max_length=80)
    species = models.CharField(max_length=120)
    number_planted = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    date_planted = models.DateField()
    photo = models.ImageField(upload_to="planting_photos/", blank=True, null=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-date_planted", "-id"]

    def __str__(self):
        return f"{self.site_name} ({self.species})"

    @property
    def latest_check(self):
        # Uses prefetched checks when available, so lists stay fast.
        checks = list(self.checks.all())
        if not checks:
            return None
        return max(checks, key=lambda c: (c.date_checked, c.id))

    @property
    def number_alive(self):
        check = self.latest_check
        return check.number_alive if check else None

    @property
    def survival_rate(self):
        """Survival rate (%) = trees alive at latest check / trees planted x 100."""
        alive = self.number_alive
        if alive is None:
            return None
        return round(alive / self.number_planted * 100, 1)

    @property
    def status(self):
        return "checked" if self.latest_check else "awaiting_first_check"


class SurvivalCheck(models.Model):
    """A follow-up visit (recommended at 3, 6 and 12 months)."""

    site = models.ForeignKey(PlantingSite, related_name="checks", on_delete=models.CASCADE)
    date_checked = models.DateField()
    number_alive = models.PositiveIntegerField()
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-date_checked", "-id"]

    def clean(self):
        if self.site_id and self.number_alive > self.site.number_planted:
            raise ValidationError(
                {"number_alive": "Number alive cannot be greater than number planted."}
            )

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.site} on {self.date_checked}: {self.number_alive} alive"
