from rest_framework.permissions import SAFE_METHODS, BasePermission


class RolePermission(BasePermission):
    """viewer: read only | engineer: read, add, edit | admin: everything (incl. delete)"""

    def has_permission(self, request, view):
        user = request.user
        if not user.is_authenticated:
            return False
        if request.method in SAFE_METHODS:  # GET, HEAD, OPTIONS
            return True
        if request.method == "DELETE":
            return user.effective_role == "admin"
        return user.effective_role in ("admin", "engineer")


class IsAdminRole(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.effective_role == "admin"