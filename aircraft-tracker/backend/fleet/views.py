from datetime import date
from decimal import Decimal, InvalidOperation

from django.db.models import Q
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import RolePermission

from .models import Aircraft, FlightHoursLog
from .serializers import AircraftSerializer


class AircraftViewSet(viewsets.ModelViewSet):
    queryset = Aircraft.objects.all()
    serializer_class = AircraftSerializer
    permission_classes = [RolePermission]

    def get_queryset(self):
        queryset = Aircraft.objects.all().order_by("registration")
        search = self.request.query_params.get("search")
        if search:
            queryset = queryset.filter(Q(registration__icontains=search) | Q(name__icontains=search))
        return queryset

    @action(detail=True, methods=["post"], url_path="add-hours")
    def add_hours(self, request, pk=None):
        aircraft = self.get_object()

        try:
            hours = Decimal(str(request.data.get("hours_added"))).quantize(Decimal("0.1"))
        except InvalidOperation:
            return Response({"detail": "Enter a valid number of hours."}, status=400)

        if hours <= 0:
            return Response({"detail": "Hours must be greater than zero."}, status=400)
        if aircraft.status != "active":
            return Response({"detail": "Hours can be added only to active aircraft."}, status=400)

        aircraft.total_flight_hours += hours
        aircraft.save()
        FlightHoursLog.objects.create(
            aircraft=aircraft,
            date=date.today(),
            hours_added=hours,
            total_after=aircraft.total_flight_hours,
            updated_by=request.user,
        )
        return Response(AircraftSerializer(aircraft).data)