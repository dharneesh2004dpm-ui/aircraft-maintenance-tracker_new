from rest_framework.views import APIView

from fleet.models import Aircraft
from .utils import get_status
from datetime import date, timedelta

from django.db.models import Q
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import RolePermission

from .models import LogEntry, MaintenanceTask
from .serializers import CompleteSerializer, LogEntrySerializer, MaintenanceTaskSerializer
import csv

from django.http import HttpResponse


class MaintenanceTaskViewSet(viewsets.ModelViewSet):
    queryset = MaintenanceTask.objects.select_related("aircraft")
    serializer_class = MaintenanceTaskSerializer
    permission_classes = [RolePermission]

    def get_queryset(self):
        queryset = MaintenanceTask.objects.select_related("aircraft").order_by("aircraft__registration", "title")
        params = self.request.query_params
        if params.get("aircraft"):
            queryset = queryset.filter(aircraft_id=params["aircraft"])
        if params.get("category"):
            queryset = queryset.filter(category=params["category"])
        if params.get("search"):
            queryset = queryset.filter(
                Q(title__icontains=params["search"]) | Q(aircraft__registration__icontains=params["search"])
            )
        return queryset

    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        wanted = request.query_params.get("status")
        if wanted:  # status database-la illa, so Python-la filter
            response.data = [task for task in response.data if task["status"] == wanted]
        return response

    @action(detail=True, methods=["post"])
    def complete(self, request, pk=None):
        """Mark task as done: logbook entry create + next due update."""
        task = self.get_object()
        serializer = CompleteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        performed_on = serializer.validated_data["performed_on"]
        hours = serializer.validated_data["hours_at_completion"]
        remarks = serializer.validated_data.get("remarks", "")

        if not task.is_active:
            return Response({"detail": "This task is inactive."}, status=400)
        if performed_on > date.today():
            return Response({"detail": "Date cannot be in the future."}, status=400)
        if hours > task.aircraft.total_flight_hours:
            return Response(
                {"detail": "Hours cannot be more than the aircraft's total flight hours. Add flight hours first."},
                status=400,
            )
        if task.last_done_hours is not None and hours < task.last_done_hours:
            return Response({"detail": "Hours cannot be less than the last recorded hours."}, status=400)

        LogEntry.objects.create(
            task=task,
            performed_by=request.user,
            performed_on=performed_on,
            hours_at_completion=hours,
            remarks=remarks,
        )

        task.last_done_date = performed_on
        task.last_done_hours = hours
        if task.is_recurring:
            if task.interval_days:
                task.next_due_date = performed_on + timedelta(days=task.interval_days)
            if task.interval_hours:
                task.next_due_hours = hours + task.interval_hours
        else:
            task.is_active = False
        task.save()

        return Response(MaintenanceTaskSerializer(task).data)


class LogEntryViewSet(viewsets.ReadOnlyModelViewSet):
    """Logbook: read only. Entries are created only through task 'complete'."""

    queryset = LogEntry.objects.select_related("task__aircraft", "performed_by")
    serializer_class = LogEntrySerializer

    def get_queryset(self):
        queryset = LogEntry.objects.select_related("task__aircraft", "performed_by").order_by(
            "-performed_on", "-id"
        )
        params = self.request.query_params
        if params.get("aircraft"):
            queryset = queryset.filter(task__aircraft_id=params["aircraft"])
        if params.get("task"):
            queryset = queryset.filter(task_id=params["task"])
        if params.get("search"):
            queryset = queryset.filter(
                Q(task__title__icontains=params["search"])
                | Q(remarks__icontains=params["search"])
                | Q(task__aircraft__registration__icontains=params["search"])
            )
        return queryset
class DashboardView(APIView):
    def get(self, request):
        tasks = MaintenanceTask.objects.select_related("aircraft")

        by_status = {"overdue": 0, "due_soon": 0, "upcoming": 0, "inactive": 0}
        by_category = {}
        attention = []

        for task in tasks:
            status = get_status(task)
            by_status[status] += 1
            by_category[task.category] = by_category.get(task.category, 0) + 1
            if status in ("overdue", "due_soon"):
                attention.append(task)

        hours_per_aircraft = [
            {"registration": a.registration, "hours": float(a.total_flight_hours)}
            for a in Aircraft.objects.order_by("registration")
        ]
        recent_logs = LogEntry.objects.select_related("task__aircraft", "performed_by").order_by(
            "-performed_on", "-id"
        )[:5]

        return Response(
            {
                "aircraft_count": Aircraft.objects.count(),
                "task_count": tasks.count(),
                "by_status": by_status,
                "by_category": [{"category": k, "count": v} for k, v in by_category.items()],
                "hours_per_aircraft": hours_per_aircraft,
                "attention": MaintenanceTaskSerializer(attention[:8], many=True).data,
                "recent_logs": LogEntrySerializer(recent_logs, many=True).data,
            }
        )    
class TaskReportCSV(APIView):
    def get(self, request):
        tasks = MaintenanceTask.objects.select_related("aircraft").order_by("aircraft__registration", "title")
        aircraft_id = request.query_params.get("aircraft")
        wanted_status = request.query_params.get("status")
        if aircraft_id:
            tasks = tasks.filter(aircraft_id=aircraft_id)

        response = HttpResponse(content_type="text/csv")
        response["Content-Disposition"] = 'attachment; filename="maintenance_report.csv"'
        writer = csv.writer(response)
        writer.writerow(["Aircraft", "Task", "Category", "Status", "Next due date", "Next due hours",
                         "Last done date", "Last done hours"])
        for task in tasks:
            status = get_status(task)
            if wanted_status and status != wanted_status:
                continue
            writer.writerow([task.aircraft.registration, task.title, task.category, status,
                             task.next_due_date or "", task.next_due_hours or "",
                             task.last_done_date or "", task.last_done_hours or ""])
        return response