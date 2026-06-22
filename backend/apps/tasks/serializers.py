from rest_framework import serializers
from .models import WorkTask


class WorkTaskSerializer(serializers.ModelSerializer):
    employeeId = serializers.IntegerField(source='employee_id', read_only=True)
    employeeName = serializers.CharField(source='employee.full_name', read_only=True)
    startTime = serializers.CharField(source='start_time', allow_blank=True, required=False)
    endTime = serializers.CharField(source='end_time', allow_blank=True, required=False)

    class Meta:
        model = WorkTask
        fields = [
            'id', 'employeeId', 'employeeName',
            'title', 'description', 'date',
            'startTime', 'endTime',
            'status', 'priority', 'tags',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'employeeId', 'employeeName', 'created_at', 'updated_at']

    def validate(self, attrs):
        user = self.context['request'].user
        if user.role != 'admin':
            from apps.attendance.models import AttendanceRecord
            from apps.attendance.views import get_ist_date
            today = get_ist_date()
            
            # Check clock-in status
            attendance = AttendanceRecord.objects.filter(employee=user, date=today).first()
            if not attendance or attendance.status not in ['working', 'on_break']:
                raise serializers.ValidationError("You must be clocked in to add or edit tasks.")
            
            # Check date restrictions
            if self.instance:
                # Update validation
                if self.instance.date != today:
                    raise serializers.ValidationError("Cannot edit tasks of previous or future days.")
                if 'date' in attrs and attrs['date'] != today:
                    raise serializers.ValidationError({"date": "Task date must remain today's date."})
            else:
                # Create validation
                task_date = attrs.get('date')
                if task_date != today:
                    raise serializers.ValidationError({"date": "Tasks can only be added for today's date."})
        return attrs

    def create(self, validated_data):
        validated_data['employee'] = self.context['request'].user
        return super().create(validated_data)
