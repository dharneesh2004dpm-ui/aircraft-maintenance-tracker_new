from rest_framework import serializers

from .models import LogEntry, MaintenanceTask
from .utils import get_status


class MaintenanceTaskSerializer(serializers.ModelSerializer):
    status = serializers.SerializerMethodField()
    aircraft_registration = serializers.CharField(source="aircraft.registration", read_only=True)
    aircraft_hours = serializers.DecimalField(
        source="aircraft.total_flight_hours", max_digits=10, decimal_places=1, read_only=True
    )

    class Meta:
        model = MaintenanceTask
        fields = "__all__"

    def get_status(self, obj):
        return get_status(obj)

    def validate(self, data):
        # PATCH-la illaadha fields-ku, instance-la irundhu edukkurom
        def pick(name):
            return data.get(name, getattr(self.instance, name, None))

        interval_type = pick("interval_type")
        if interval_type in ("calendar", "both") and not pick("interval_days"):
            raise serializers.ValidationError({"interval_days": "Required for this interval type."})
        if interval_type in ("hours", "both") and not pick("interval_hours"):
            raise serializers.ValidationError({"interval_hours": "Required for this interval type."})
        return data


class CompleteSerializer(serializers.Serializer):
    performed_on = serializers.DateField()
    hours_at_completion = serializers.DecimalField(max_digits=10, decimal_places=1)
    remarks = serializers.CharField(required=False, allow_blank=True)


class LogEntrySerializer(serializers.ModelSerializer):
    task_title = serializers.CharField(source="task.title", read_only=True)
    aircraft_registration = serializers.CharField(source="task.aircraft.registration", read_only=True)
    performed_by_name = serializers.SerializerMethodField()

    class Meta:
        model = LogEntry
        fields = [
            "id", "task", "task_title", "aircraft_registration", "performed_by_name",
            "performed_on", "hours_at_completion", "remarks", "created_at",
        ]

    def get_performed_by_name(self, obj):
        return obj.performed_by.username if obj.performed_by else None