from django.contrib import admin

from .models import LogEntry, MaintenanceTask


class MaintenanceTaskAdmin(admin.ModelAdmin):
    list_display = ("title", "aircraft", "interval_type", "next_due_date", "next_due_hours", "is_active")
    list_filter = ("aircraft", "category", "is_active")
    search_fields = ("title",)


class LogEntryAdmin(admin.ModelAdmin):
    list_display = ("task", "performed_on", "hours_at_completion", "performed_by")


admin.site.register(MaintenanceTask, MaintenanceTaskAdmin)
admin.site.register(LogEntry, LogEntryAdmin)