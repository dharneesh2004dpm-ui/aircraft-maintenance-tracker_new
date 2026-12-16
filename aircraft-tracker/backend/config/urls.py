"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from accounts.views import LoginView
from fleet.views import AircraftViewSet
from maintenance.views import LogEntryViewSet, MaintenanceTaskViewSet
from maintenance.views import DashboardView, LogEntryViewSet, MaintenanceTaskViewSet
from accounts.views import LoginView, UserViewSet
from maintenance.views import DashboardView, LogEntryViewSet, MaintenanceTaskViewSet, TaskReportCSV 
from accounts.views import LoginView, UserViewSet

router = DefaultRouter()
router.register("aircraft", AircraftViewSet)
router.register("tasks", MaintenanceTaskViewSet)
router.register("logs", LogEntryViewSet)
router = DefaultRouter()
router.register("aircraft", AircraftViewSet)
router.register("tasks", MaintenanceTaskViewSet)
router.register("logs", LogEntryViewSet)
router.register("users", UserViewSet)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/login/", LoginView.as_view()),
    path("api/dashboard/", DashboardView.as_view()),
    path("api/reports/tasks.csv", TaskReportCSV.as_view()),
    path("api/", include(router.urls)),
]