from django.contrib import admin
from .models import WorkTask


@admin.register(WorkTask)
class WorkTaskAdmin(admin.ModelAdmin):
    list_display = ('employee', 'title', 'date', 'status', 'priority')
    list_filter = ('status', 'priority', 'date')
    search_fields = ('employee__full_name', 'title')
    ordering = ('-date',)
