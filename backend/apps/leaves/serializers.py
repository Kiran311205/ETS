from rest_framework import serializers
from .models import LeaveRequest


class LeaveRequestSerializer(serializers.ModelSerializer):
    employeeId = serializers.IntegerField(source='employee_id', read_only=True)
    employeeName = serializers.CharField(source='employee.full_name', read_only=True)
    leaveType = serializers.CharField(source='leave_type')
    startDate = serializers.DateField(source='start_date')
    endDate = serializers.DateField(source='end_date')
    appliedOn = serializers.DateField(source='applied_on', read_only=True)
    reviewedBy = serializers.SerializerMethodField()
    reviewedOn = serializers.DateField(source='reviewed_on', read_only=True, allow_null=True)
    rejectionReason = serializers.CharField(
        source='rejection_reason', allow_null=True, required=False
    )

    class Meta:
        model = LeaveRequest
        fields = [
            'id', 'employeeId', 'employeeName',
            'leaveType', 'reason', 'startDate', 'endDate', 'days',
            'status', 'appliedOn', 'reviewedBy', 'reviewedOn', 'rejectionReason',
        ]
        read_only_fields = ['id', 'days', 'status', 'appliedOn', 'reviewedBy', 'reviewedOn']

    def get_reviewedBy(self, obj):
        return obj.reviewed_by.full_name if obj.reviewed_by else None

    def create(self, validated_data):
        start = validated_data['start_date']
        end = validated_data['end_date']
        days = (end - start).days + 1
        validated_data['days'] = days
        validated_data['employee'] = self.context['request'].user
        return LeaveRequest.objects.create(**validated_data)
