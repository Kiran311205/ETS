from rest_framework import serializers
from .models import AttendanceRecord


class AttendanceRecordSerializer(serializers.ModelSerializer):
    employeeId = serializers.IntegerField(source='employee_id', read_only=True)
    employeeName = serializers.CharField(source='employee.full_name', read_only=True)
    loginTime = serializers.DateTimeField(source='login_time', allow_null=True)
    logoutTime = serializers.DateTimeField(source='logout_time', allow_null=True)
    isLate = serializers.BooleanField(source='is_late')
    isEarlyLogout = serializers.BooleanField(source='is_early_logout')
    totalWorkSeconds = serializers.IntegerField(source='total_work_seconds')
    effectiveWorkSeconds = serializers.IntegerField(source='effective_work_seconds')
    totalBreakSeconds = serializers.IntegerField(source='total_break_seconds')

    class Meta:
        model = AttendanceRecord
        fields = [
            'id', 'employeeId', 'employeeName', 'date',
            'loginTime', 'logoutTime', 'status',
            'isLate', 'isEarlyLogout',
            'totalWorkSeconds', 'effectiveWorkSeconds', 'totalBreakSeconds',
            'breaks',
        ]
