from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = [
        ("admin", "Admin"),
        ("engineer", "Engineer"),
        ("viewer", "Viewer"),
    ]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="viewer")

    def __str__(self):
        return f"{self.username} ({self.role})"
    @property
    def effective_role(self):
        # superuser-a always admin-a eduthukkalaam
        if self.is_superuser:
            return "admin"
        return self.role