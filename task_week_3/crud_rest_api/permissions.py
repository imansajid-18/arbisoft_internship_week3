from rest_framework.permissions import BasePermission
from crud_rest_api.models import UserRole


class IsOwnerOrAdmin(BasePermission):
    def has_object_permission(self, request, view, obj):
        is_admin = UserRole.objects.filter(user=request.user, role__name__iexact='Admin').exists()
        return obj.user == request.user or is_admin