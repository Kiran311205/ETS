from django.db import models
# pyrefly: ignore [missing-import]
from apps.accounts.models import CustomUser


class Notification(models.Model):
    TYPE_CHOICES = [
        ('leave_approved', 'Leave Approved'),
        ('leave_rejected', 'Leave Rejected'),
        ('announcement', 'Announcement'),
        ('reminder', 'Reminder'),
        ('general', 'General'),
    ]

    employee = models.ForeignKey(
        CustomUser, on_delete=models.CASCADE, related_name='notifications'
    )
    type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='general')
    title = models.CharField(max_length=200)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Notification'

    def __str__(self):
        return f"{self.employee.full_name} — {self.title}"


class Announcement(models.Model):
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
    ]

    title = models.CharField(max_length=200)
    content = models.TextField()
    posted_by = models.ForeignKey(
        CustomUser, on_delete=models.SET_NULL, null=True, related_name='announcements'
    )
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Announcement'

    def __str__(self):
        return self.title
