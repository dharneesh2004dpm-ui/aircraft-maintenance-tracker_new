from django.contrib import admin

from .models import Aircraft, FlightHoursLog


class AircraftAdmin(admin.ModelAdmin):
    list_display = ("registration", "name", "aircraft_type", "total_flight_hours", "status")
    list_filter = ("status",)
    search_fields = ("registration", "name")


admin.site.register(Aircraft, AircraftAdmin)
admin.site.register(FlightHoursLog)