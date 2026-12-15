from django.conf import settings
from django.db import models

from fleet.models import Aircraft


class MaintenanceTask(models.Model):
    CATEGORY_CHOICES = [
        ("inspection", "Inspection"),
        ("lubrication", "Lubrication"),
        ("replacement", "Replacement"),
        ("overhaul", "Overhaul"),
        ("other", "Other"),
    ]
    INTERVAL_CHOICES = [
        ("calendar", "Calendar (days)"),
        ("hours", "Flight hours"),
        ("both", "Both (whichever first)"),
    ]

    aircraft = models.ForeignKey(Aircraft, on_delete=models.CASCADE, related_name="tasks")
    title = models.CharField(max_length=150)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default="inspection")

    interval_type = models.CharField(max_length=20, choices=INTERVAL_CHOICES)
    interval_days = models.PositiveIntegerField(null=True, blank=True)
    interval_hours = models.DecimalField(max_digits=8, decimal_places=1, null=True, blank=True)

    last_done_date = models.DateField(null=True, blank=True)
    last_done_hours = models.DecimalField(max_digits=10, decimal_places=1, null=True, blank=True)

    next_due_date = models.DateField(null=True, blank=True)
    next_due_hours = models.DecimalField(max_digits=10, decimal_places=1, null=True, blank=True)

    is_recurring = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.aircraft.registration}: {self.title}"


class LogEntry(models.Model):
    task = models.ForeignKey(MaintenanceTask, on_delete=models.CASCADE, related_name="logs")
    performed_by = models.ForeignKey(
    settings.AUTH_USER_MODEL,
    on_delete=models.SET_NULL,
    null=True,
    blank=True,
    related_name="log_entries",
)
    performed_on = models.DateField()
    hours_at_completion = models.DecimalField(max_digits=10, decimal_places=1)
    remarks = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.task.title} done on {self.performed_on}"