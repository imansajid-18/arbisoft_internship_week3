# Register your models here.
from django.contrib import admin
from .models import Note, Role, UserRole

admin.site.register(Note)
admin.site.register(Role)
admin.site.register(UserRole)