from rest_framework import serializers
from .models import Notification, Announcement


class NotificationSerializer(serializers.ModelSerializer):
    isRead = serializers.BooleanField(source='is_read', required=False)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    employeeId = serializers.IntegerField(source='employee_id', read_only=True)

    class Meta:
        model = Notification
        fields = ['id', 'employeeId', 'type', 'title', 'message', 'isRead', 'createdAt']
        read_only_fields = ['id', 'employeeId', 'createdAt']


class AnnouncementSerializer(serializers.ModelSerializer):
    postedBy = serializers.SerializerMethodField()
    postedAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = Announcement
        fields = ['id', 'title', 'content', 'postedBy', 'postedAt', 'priority']
        read_only_fields = ['id', 'postedBy', 'postedAt']

    def get_postedBy(self, obj):
        return obj.posted_by.full_name if obj.posted_by else 'Admin'

    def create(self, validated_data):
        validated_data['posted_by'] = self.context['request'].user
        return super().create(validated_data)
