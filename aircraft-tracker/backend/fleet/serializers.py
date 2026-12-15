from rest_framework import serializers

from .models import Aircraft


class AircraftSerializer(serializers.ModelSerializer):
    class Meta:
        model = Aircraft
        fields = "__all__"

    def validate_total_flight_hours(self, value):
        # Create pannum bodhu start hours kudukkalaam. Aprom "Add hours" thaan.
        if self.instance and value != self.instance.total_flight_hours:
            raise serializers.ValidationError("Use 'Add hours' to change flight hours.")
        return value