from rest_framework import viewsets, generics
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth.models import User
from crud_rest_api.models import Note, UserRole
from .serializers import NoteSerializer, RegisterSerializer
from .permissions import IsOwnerOrAdmin
from rest_framework.views import APIView
from rest_framework.response import Response

class NoteViewSet(viewsets.ModelViewSet):
    queryset = Note.objects.all()
    serializer_class = NoteSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrAdmin]

    def get_queryset(self):
        user = self.request.user
        is_admin = UserRole.objects.filter(user=user, role__name__iexact='Admin').exists()
        queryset = Note.objects.filter(user=user)
        user_id = self.request.query_params.get('user')
        if is_admin and user_id:
            queryset = Note.objects.filter(user__id=user_id)
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer

class AdminUserListView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        is_admin = UserRole.objects.filter(user=request.user, role__name__iexact='Admin').exists()
        if not is_admin:
            return Response({"detail": "You do not have permission to perform this action."}, status=403)
        users = User.objects.all()
        data = [{"id": u.id, "username": u.username, "email": u.email} for u in users]
        return Response(data)

class MeView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        user_role = UserRole.objects.filter(user=request.user).first()
        role_name = user_role.role.name if user_role else "User"
        return Response({
            "username": request.user.username,
            "role": role_name
        })