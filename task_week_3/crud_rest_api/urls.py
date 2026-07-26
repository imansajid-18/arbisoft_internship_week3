from django.urls import include, path
from rest_framework import routers
import crud_rest_api.views as views
from .views import RegisterView,AdminUserListView,MeView

router = routers.DefaultRouter()
router.register(r"notes", views.NoteViewSet)

urlpatterns = [
    path("", include(router.urls)),
    path("register/", RegisterView.as_view(), name="register"),
    path("admin/users/", views.AdminUserListView.as_view(), name="admin_user_list"),
    path('me/', MeView.as_view(), name='me-view'),
]