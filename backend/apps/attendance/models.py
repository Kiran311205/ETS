from django.db import models
# pyrefly: ignore [missing-import]
from apps.accounts.models import CustomUser


class AttendanceRecord(models.Model):
    STATUS_CHOICES = [
        ('working', 'Working'),
        ('on_break', 'On Break'),
        ('logged_out', 'Logged Out'),
    ]

    employee = models.ForeignKey(
        CustomUser, on_delete=models.CASCADE, related_name='attendance_records'
    )
    date = models.DateField()
    login_time = models.DateTimeField(null=True, blank=True)
    logout_time = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='working')
    is_late = models.BooleanField(default=False)
    is_early_logout = models.BooleanField(default=False)
    total_work_seconds = models.IntegerField(default=0)
    effective_work_seconds = models.IntegerField(default=0)
    total_break_seconds = models.IntegerField(default=0)
    # breaks stored as list of {start: ISO, end: ISO|null}
    breaks = models.JSONField(default=list)

    class Meta:
        unique_together = ['employee', 'date']
        ordering = ['-date']
        verbose_name = 'Attendance Record'

    def __str__(self):
        return f"{self.employee.full_name} — {self.date} ({self.status})"
