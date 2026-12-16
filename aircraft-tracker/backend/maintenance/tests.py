from datetime import date, timedelta
from decimal import Decimal

from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import User
from fleet.models import Aircraft

from .models import MaintenanceTask
from .utils import get_status


class StatusTests(TestCase):
    def setUp(self):
        # Aircraft has 100 flight hours
        self.aircraft = Aircraft.objects.create(
            registration="VT-T1", name="Test", aircraft_type="Cessna", total_flight_hours=Decimal("100.0")
        )

    def make_task(self, **extra):
        data = dict(
            aircraft=self.aircraft,
            title="Test task",
            interval_type="hours",
            interval_hours=Decimal("50.0"),
            next_due_hours=Decimal("200.0"),
        )
        data.update(extra)
        return MaintenanceTask.objects.create(**data)

    def test_upcoming(self):
        self.assertEqual(get_status(self.make_task()), "upcoming")

    def test_due_soon_by_hours(self):
        task = self.make_task(next_due_hours=Decimal("105.0"))
        self.assertEqual(get_status(task), "due_soon")

    def test_overdue_by_hours(self):
        task = self.make_task(next_due_hours=Decimal("100.0"))
        self.assertEqual(get_status(task), "overdue")

    def test_overdue_by_date(self):
        task = self.make_task(
            interval_type="calendar",
            interval_days=30,
            interval_hours=None,
            next_due_hours=None,
            next_due_date=date.today() - timedelta(days=1),
        )
        self.assertEqual(get_status(task), "overdue")

    def test_inactive(self):
        task = self.make_task(is_active=False, next_due_hours=Decimal("90.0"))
        self.assertEqual(get_status(task), "inactive")


class ApiTests(TestCase):
    def setUp(self):
        self.engineer = User.objects.create_user("eng", password="pass12345", role="engineer")
        self.viewer = User.objects.create_user("view", password="pass12345", role="viewer")
        self.aircraft = Aircraft.objects.create(
            registration="VT-T2", name="Test2", aircraft_type="ATR", total_flight_hours=Decimal("100.0")
        )

    def client_for(self, user):
        client = APIClient()
        client.force_authenticate(user=user)
        return client

    def test_login_returns_token_and_role(self):
        response = APIClient().post(
            "/api/login/", {"username": "eng", "password": "pass12345"}, format="json"
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("token", response.data)
        self.assertEqual(response.data["role"], "engineer")

    def test_no_login_no_access(self):
        self.assertEqual(APIClient().get("/api/aircraft/").status_code, 401)

    def test_viewer_cannot_create_aircraft(self):
        payload = {"registration": "VT-N1", "name": "N", "aircraft_type": "ATR", "total_flight_hours": "10.0"}
        response = self.client_for(self.viewer).post("/api/aircraft/", payload, format="json")
        self.assertEqual(response.status_code, 403)

    def test_engineer_can_create_aircraft(self):
        payload = {"registration": "VT-N2", "name": "N", "aircraft_type": "ATR", "total_flight_hours": "10.0"}
        response = self.client_for(self.engineer).post("/api/aircraft/", payload, format="json")
        self.assertEqual(response.status_code, 201)

    def test_add_hours(self):
        response = self.client_for(self.engineer).post(
            f"/api/aircraft/{self.aircraft.id}/add-hours/", {"hours_added": "5.0"}, format="json"
        )
        self.assertEqual(response.status_code, 200)
        self.aircraft.refresh_from_db()
        self.assertEqual(self.aircraft.total_flight_hours, Decimal("105.0"))

    def test_complete_task_updates_next_due(self):
        task = MaintenanceTask.objects.create(
            aircraft=self.aircraft,
            title="Oil change",
            interval_type="hours",
            interval_hours=Decimal("50.0"),
            next_due_hours=Decimal("100.0"),
        )
        response = self.client_for(self.engineer).post(
            f"/api/tasks/{task.id}/complete/",
            {"performed_on": date.today().isoformat(), "hours_at_completion": "100.0", "remarks": "ok"},
            format="json",
        )
        
        self.assertEqual(response.status_code, 200)
        task.refresh_from_db()
        self.assertEqual(task.next_due_hours, Decimal("150.0"))
        self.assertEqual(task.logs.count(), 1)
    def test_csv_report(self):
        response = self.client_for(self.viewer).get("/api/reports/tasks.csv")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "text/csv")

    def test_users_endpoint_is_admin_only(self):
        self.assertEqual(self.client_for(self.engineer).get("/api/users/").status_code, 403)