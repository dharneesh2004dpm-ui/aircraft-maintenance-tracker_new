from django.conf import settings
from django.db import models


class Aircraft(models.Model):
    STATUS_CHOICES = [
        ("active", "Active"),
        ("grounded", "Grounded"),
        ("retired", "Retired"),
    ]

    registration = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=100)
    aircraft_type = models.CharField(max_length=100)
    total_flight_hours = models.DecimalField(max_digits=10, decimal_places=1, default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.registration} - {self.name}"


class FlightHoursLog(models.Model):
    aircraft = models.ForeignKey(Aircraft, on_delete=models.CASCADE, related_name="hours_logs")
    date = models.DateField()
    hours_added = models.DecimalField(max_digits=8, decimal_places=1)
    total_after = models.DecimalField(max_digits=10, decimal_places=1)
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True
    )

    def __str__(self):
        return f"{self.aircraft.registration}: +{self.hours_added} h"