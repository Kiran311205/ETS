from django.contrib import admin
from .models import AttendanceRecord


@admin.register(AttendanceRecord)
class AttendanceRecordAdmin(admin.ModelAdmin):
    list_display = ('employee', 'date', 'status', 'login_time', 'logout_time', 'is_late', 'is_early_logout')
    list_filter = ('status', 'is_late', 'date')
    search_fields = ('employee__full_name', 'employee__email')
    ordering = ('-date',)
    readonly_fields = ('total_work_seconds', 'effective_work_seconds', 'total_break_seconds')
